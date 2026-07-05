const { Application, JobOffer, StudentProfile, CompanyProfile, Notification, User } = require('../models');
const parsePagination = require('../middlewares/pagination.helper');
const { pruneNotifications } = require('./notification.controller');

const apply = async (req, res, next) => {
  try {
    const student = await StudentProfile.findOne({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Perfil de estudiante no encontrado.' });

    const offer = await JobOffer.findByPk(req.params.id, {
      include: [{ model: CompanyProfile, as: 'company' }],
    });

    if (!offer || !offer.isActive) {
      return res.status(404).json({ message: 'Oferta no encontrada.' });
    }

    if (offer.expiresAt && offer.expiresAt < new Date()) {
      return res.status(404).json({ message: 'Oferta no encontrada.' });
    }

    const [application, created] = await Application.findOrCreate({
      where: { studentId: student.id, jobOfferId: offer.id },
      defaults: { coverLetter: req.body.coverLetter || null },
    });

    if (!created) {
      return res.status(409).json({ message: 'Ya te postulaste a esta oferta.' });
    }

    if (offer.company) {
      const companyUser = await User.findByPk(offer.company.userId);
      if (companyUser) {
        await Notification.create({
          userId: companyUser.id,
          type: 'application_update',
          title: 'Nueva postulación recibida',
          message: `${student.firstName} ${student.lastName} se postuló a "${offer.title}".`,
          relatedId: offer.id,
        });
        await pruneNotifications(companyUser.id);
      }
    }

    const studentUser = await User.findByPk(req.user.id);
    if (studentUser) {
      await Notification.create({
        userId: studentUser.id,
        type: 'application_update',
        title: 'Postulación enviada',
        message: `Tu postulación a "${offer.title}" fue enviada exitosamente.`,
        relatedId: offer.id,
      });
      await pruneNotifications(studentUser.id);
    }

    return res.status(201).json({ message: 'Postulación enviada exitosamente.', application });
  } catch (error) {
    next(error);
  }
};

const getMyApplications = async (req, res, next) => {
  try {
    const student = await StudentProfile.findOne({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Perfil de estudiante no encontrado.' });

    const { page, limit, offset } = parsePagination(req.query);

    const { count, rows } = await Application.findAndCountAll({
      where: { studentId: student.id },
      include: [{
        model: JobOffer,
        as: 'jobOffer',
        include: [{ model: CompanyProfile, as: 'company', attributes: ['companyName', 'logoPath'] }],
      }],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    });

    return res.status(200).json({
      total: count,
      page,
      totalPages: Math.ceil(count / limit),
      applications: rows,
    });
  } catch (error) {
    next(error);
  }
};

const getOfferApplications = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findOne({ where: { userId: req.user.id } });
    if (!company) return res.status(404).json({ message: 'Perfil de empresa no encontrado.' });

    const offer = await JobOffer.findByPk(req.params.id);

    if (!offer || offer.companyId !== company.id) {
      return res.status(404).json({ message: 'Oferta no encontrada.' });
    }

    const applications = await Application.findAll({
      where: { jobOfferId: offer.id },
      include: [{ model: StudentProfile, as: 'student', attributes: ['id', 'firstName', 'lastName', 'career', 'studyYear', 'city'] }],
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({ applications });
  } catch (error) {
    next(error);
  }
};

const updateApplicationStatus = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findOne({ where: { userId: req.user.id } });
    if (!company) return res.status(404).json({ message: 'Perfil de empresa no encontrado.' });

    const application = await Application.findByPk(req.params.applicationId, {
      include: [
        { model: JobOffer, as: 'jobOffer' },
        { model: StudentProfile, as: 'student' },
      ],
    });

    if (!application || application.jobOffer.companyId !== company.id) {
      return res.status(404).json({ message: 'Postulación no encontrada.' });
    }

    if (application.jobOfferId !== parseInt(req.params.id)) {
      return res.status(404).json({ message: 'Postulación no encontrada.' });
    }

    await application.update({ status: req.body.status });

    const statusMessages = {
      reviewing: 'Tu postulación está siendo revisada.',
      interview: '¡Te invitaron a una entrevista!',
      accepted: '¡Felicitaciones! Tu postulación fue aceptada.',
      rejected: 'Tu postulación no fue seleccionada en esta ocasión.',
    };

    if (statusMessages[req.body.status] && application.student) {
      const studentUser = await User.findByPk(application.student.userId);
      if (studentUser) {
        await Notification.create({
          userId: studentUser.id,
          type: 'application_update',
          title: 'Actualización de tu postulación',
          message: `${application.jobOffer.title}: ${statusMessages[req.body.status]}`,
          relatedId: application.jobOfferId,
        });
        await pruneNotifications(studentUser.id);
      }
    }

    return res.status(200).json({ message: 'Estado actualizado exitosamente.', application });
  } catch (error) {
    next(error);
  }
};

module.exports = { apply, getMyApplications, getOfferApplications, updateApplicationStatus };