const { JobOffer, CompanyProfile, StudentProfile, Notification } = require('../models');
const { Op } = require('sequelize');

// Campos permitidos explícitamente para evitar mass assignment
const ALLOWED_FIELDS = [
  'title', 'description', 'city', 'modality', 'schedule',
  'salary', 'category', 'tags', 'acceptsNoExperience', 'acceptsStudents', 'expiresAt'
];

const createOffer = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findOne({ where: { userId: req.user.id } });

    if (!company) {
      return res.status(404).json({ message: 'Perfil de empresa no encontrado.' });
    }

    if (!company.isVerified) {
      return res.status(403).json({ message: 'Tu empresa debe ser verificada para publicar ofertas.' });
    }

    // Extraer solo campos permitidos (evita que se envíe isFeatured, companyId, isActive, etc.)
    const allowedData = {};
    ALLOWED_FIELDS.forEach(field => {
      if (req.body[field] !== undefined) allowedData[field] = req.body[field];
    });

    const offer = await JobOffer.create({ ...allowedData, companyId: company.id });

    const studentWhere = {};
    if (offer.city) studentWhere.city = { [Op.iLike]: `%${offer.city}%` };

    const students = await StudentProfile.findAll({
      where: studentWhere,
      attributes: ['userId'],
    });

    if (students.length > 0) {
      const notifications = students.map((s) => ({
        userId: s.userId,
        type: 'new_offer',
        title: 'Nueva oferta detectada',
        message: `${company.companyName} publicó "${offer.title}" en ${offer.city || 'Argentina'}.`,
        relatedId: offer.id,
      }));
      await Notification.bulkCreate(notifications);
    }

    return res.status(201).json({ message: 'Oferta creada exitosamente.', offer });
  } catch (error) {
    next(error);
  }
};

const getOffers = async (req, res, next) => {
  try {
    const { search, city, category, acceptsNoExperience, acceptsStudents, schedule, modality, page = 1, limit = 10 } = req.query;

    const where = {
      isActive: true,
      [Op.or]: [{ expiresAt: null }, { expiresAt: { [Op.gt]: new Date() } }],
    };

    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
      ];
    }

    if (city) where.city = { [Op.iLike]: `%${city}%` };
    if (category) where.category = category;
    if (acceptsNoExperience) where.acceptsNoExperience = acceptsNoExperience === 'true';
    if (acceptsStudents) where.acceptsStudents = acceptsStudents === 'true';
    if (schedule) where.schedule = schedule;
    if (modality) where.modality = modality;

    const offset = (page - 1) * limit;

    const { count, rows } = await JobOffer.findAndCountAll({
      where,
      include: [{ model: CompanyProfile, as: 'company', attributes: ['companyName', 'logoPath', 'city'] }],
      order: [['isFeatured', 'DESC'], ['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    return res.status(200).json({
      total: count,
      page: parseInt(page),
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
      return res.status(404).json({ message: 'Oferta no encontrada.' });
    }

    return res.status(200).json({ offer });
  } catch (error) {
    next(error);
  }
};

const updateOffer = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findOne({ where: { userId: req.user.id } });
    const offer = await JobOffer.findByPk(req.params.id);

    if (!offer || offer.companyId !== company.id) {
      return res.status(404).json({ message: 'Oferta no encontrada.' });
    }

    // Extraer solo campos permitidos
    const allowedData = {};
    ALLOWED_FIELDS.forEach(field => {
      if (req.body[field] !== undefined) allowedData[field] = req.body[field];
    });

    await offer.update(allowedData);

    return res.status(200).json({ message: 'Oferta actualizada exitosamente.', offer });
  } catch (error) {
    next(error);
  }
};

const deleteOffer = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findOne({ where: { userId: req.user.id } });
    const offer = await JobOffer.findByPk(req.params.id);

    if (!offer || offer.companyId !== company.id) {
      return res.status(404).json({ message: 'Oferta no encontrada.' });
    }

    await offer.update({ isActive: false });

    return res.status(200).json({ message: 'Oferta eliminada exitosamente.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createOffer, getOffers, getOfferById, updateOffer, deleteOffer };