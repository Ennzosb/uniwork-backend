const { JobOffer, CompanyProfile, StudentProfile, Notification, Application } = require('../models');
const { Op } = require('sequelize');
const parsePagination = require('../middlewares/pagination.helper');

const ALLOWED_FIELDS = [
  'title', 'description', 'city', 'modality', 'schedule',
  'salary', 'category', 'tags', 'acceptsNoExperience', 'acceptsStudents', 'expiresAt'
];

const VALID_CATEGORIES = ['flexible', 'internship'];
const VALID_SCHEDULES = ['full-time', 'part-time'];
const VALID_MODALITIES = ['presential', 'remote', 'hybrid'];

const createOffer = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findOne({ where: { userId: req.user.id } });

    if (!company) {
      return res.status(404).json({ message: 'Perfil de empresa no encontrado.' });
    }

    if (!company.isVerified) {
      return res.status(403).json({ message: 'Tu empresa debe ser verificada para publicar ofertas.' });
    }

    const allowedData = {};
    ALLOWED_FIELDS.forEach(field => {
      if (req.body[field] !== undefined) allowedData[field] = req.body[field];
    });

    if (req.body.status !== undefined) {
      allowedData.isActive = req.body.status === 'active';
    }

    const offer = await JobOffer.create({ ...allowedData, companyId: company.id });

    return res.status(201).json({ message: 'Oferta creada exitosamente.', offer });
  } catch (error) {
    next(error);
  }
};

const getOffers = async (req, res, next) => {
  try {
    const { search, city, category, acceptsStudents, schedule, modality, isFeatured } = req.query;
    const { page, limit, offset } = parsePagination(req.query);

    const where = {
      isActive: true,
      [Op.and]: [
        { [Op.or]: [{ expiresAt: null }, { expiresAt: { [Op.gt]: new Date() } }] }
      ],
    };

    if (search) {
      where[Op.and].push({
        [Op.or]: [
          { title: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
          { city: { [Op.iLike]: `%${search}%` } },
        ]
      });
    }

    if (city) where.city = { [Op.iLike]: `%${city}%` };
    if (category && VALID_CATEGORIES.includes(category)) where.category = category;
    if (schedule && VALID_SCHEDULES.includes(schedule)) where.schedule = schedule;
    if (modality && VALID_MODALITIES.includes(modality)) where.modality = modality;
    if (acceptsStudents !== undefined) where.acceptsStudents = acceptsStudents === 'true';
    if (isFeatured === 'true') where.isFeatured = true;

    const { count, rows } = await JobOffer.findAndCountAll({
      where,
      include: [{ model: CompanyProfile, as: 'company', attributes: ['companyName', 'logoPath', 'city'] }],
      order: [['isFeatured', 'DESC'], ['createdAt', 'DESC']],
      limit,
      offset,
    });

    return res.status(200).json({
      total: count,
      page,
      totalPages: Math.ceil(count / limit),
      offers: rows,
    });
  } catch (error) {
    next(error);
  }
};

const getOfferById = async (req, res, next) => {
  try {
    const offer = await JobOffer.findByPk(req.params.id, {
      include: [{ model: CompanyProfile, as: 'company', attributes: ['companyName', 'logoPath', 'city', 'description'] }],
    });

    if (!offer || !offer.isActive) {
      return res.status(404).json({ message: 'Oferta no disponible.' });
    }

    if (offer.expiresAt && offer.expiresAt < new Date()) {
      return res.status(404).json({ message: 'Oferta no disponible.' });
    }

    let alreadyApplied = false;
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      try {
        const jwt = require('jsonwebtoken');
        const { User } = require('../models');
        const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
        const user = await User.findByPk(decoded.id);
        if (user && user.isActive && decoded.tokenVersion === user.tokenVersion && user.role === 'student') {
          const student = await StudentProfile.findOne({ where: { userId: user.id } });
          if (student) {
            const app = await Application.findOne({ where: { studentId: student.id, jobOfferId: offer.id } });
            alreadyApplied = !!app;
          }
        }
      } catch {} // token ausente o inválido: ignorar
    }

    return res.status(200).json({ offer: { ...offer.toJSON(), already_applied: alreadyApplied } });
  } catch (error) {
    next(error);
  }
};

const updateOffer = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findOne({ where: { userId: req.user.id } });

    if (!company) {
      return res.status(404).json({ message: 'Perfil de empresa no encontrado.' });
    }

    const offer = await JobOffer.findByPk(req.params.id);

    if (!offer || offer.companyId !== company.id) {
      return res.status(404).json({ message: 'Oferta no encontrada.' });
    }

    const allowedData = {};
    ALLOWED_FIELDS.forEach(field => {
      if (req.body[field] !== undefined) allowedData[field] = req.body[field];
    });

    if (req.body.status !== undefined) {
      allowedData.isActive = req.body.status === 'active';
    }

    await offer.update(allowedData);

    return res.status(200).json({ message: 'Oferta actualizada exitosamente.', offer });
  } catch (error) {
    next(error);
  }
};

const deleteOffer = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findOne({ where: { userId: req.user.id } });

    if (!company) {
      return res.status(404).json({ message: 'Perfil de empresa no encontrado.' });
    }

    const offer = await JobOffer.findByPk(req.params.id);

    if (!offer || offer.companyId !== company.id) {
      return res.status(404).json({ message: 'Oferta no encontrada.' });
    }

    await offer.update({ isActive: false });

    await Application.update(
      { status: 'closed' },
      { where: { jobOfferId: offer.id, status: ['sent', 'reviewing', 'interview'] } }
    );

    return res.status(200).json({ message: 'Oferta eliminada exitosamente.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createOffer, getOffers, getOfferById, updateOffer, deleteOffer };