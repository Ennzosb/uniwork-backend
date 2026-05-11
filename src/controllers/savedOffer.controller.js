const { SavedOffer, JobOffer, StudentProfile, CompanyProfile } = require('../models');

const saveOffer = async (req, res, next) => {
  try {
    const student = await StudentProfile.findOne({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Perfil de estudiante no encontrado.' });

    const offer = await JobOffer.findByPk(req.params.id);
    if (!offer || !offer.isActive) {
      return res.status(404).json({ message: 'Oferta no encontrada.' });
    }

    const existing = await SavedOffer.findOne({
      where: { studentId: student.id, jobOfferId: offer.id },
    });

    if (existing) {
      return res.status(409).json({ message: 'La oferta ya está guardada.' });
    }

    await SavedOffer.create({ studentId: student.id, jobOfferId: offer.id });

    return res.status(201).json({ message: 'Oferta guardada exitosamente.' });
  } catch (error) {
    next(error);
  }
};

const unsaveOffer = async (req, res, next) => {
  try {
    const student = await StudentProfile.findOne({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Perfil de estudiante no encontrado.' });

    const saved = await SavedOffer.findOne({
      where: { studentId: student.id, jobOfferId: req.params.id },
    });

    if (!saved) {
      return res.status(404).json({ message: 'Oferta no encontrada en guardados.' });
    }

    await saved.destroy();

    return res.status(200).json({ message: 'Oferta eliminada de guardados.' });
  } catch (error) {
    next(error);
  }
};

const getSavedOffers = async (req, res, next) => {
  try {
    const student = await StudentProfile.findOne({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ message: 'Perfil de estudiante no encontrado.' });

    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await SavedOffer.findAndCountAll({
      where: { studentId: student.id },
      include: [{
        model: JobOffer,
        as: 'jobOffer',
        include: [{ model: CompanyProfile, as: 'company', attributes: ['companyName', 'logoPath'] }],
      }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    return res.status(200).json({
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / limit),
      saved: rows,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { saveOffer, unsaveOffer, getSavedOffers };