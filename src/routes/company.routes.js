const { CompanyProfile, User, JobOffer, Application, StudentProfile } = require('../models');
const { Op } = require('sequelize');
const { fileTypeFromFile } = require('file-type');
const fs = require('fs');
const parsePagination = require('../middlewares/pagination.helper');

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const VALID_AVAILABILITIES = ['morning', 'afternoon', 'night', 'full-time', 'part-time'];

const getProfile = async (req, res, next) => {
  try {
    const profile = await CompanyProfile.findOne({
      where: { userId: req.user.id },
      attributes: { exclude: ['logoPath'] },
      include: [{ model: User, as: 'user', attributes: ['email'] }],
    });

    if (!profile) {
      return res.status(404).json({ message: 'Perfil no encontrado.' });
    }

    return res.status(200).json({ profile });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const profile = await CompanyProfile.findOne({ where: { userId: req.user.id } });

    if (!profile) {
      return res.status(404).json({ message: 'Perfil no encontrado.' });
    }

    const ALLOWED_UPDATE_FIELDS = ['companyName', 'description', 'industry', 'city', 'website', 'contactEmail'];
    const updateData = {};
    ALLOWED_UPDATE_FIELDS.forEach(field => {
      if (req.body[field] !== undefined) updateData[field] = req.body[field];
    });

    await profile.update(updateData);

    return res.status(200).json({ message: 'Perfil actualizado exitosamente.', profile });
  } catch (error) {
    next(error);
  }
};

const getMyOffers = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findOne({ where: { userId: req.user.id } });

    if (!company) {
      return res.status(404).json({ message: 'Perfil no encontrado.' });
    }

    const { page, limit, offset } = parsePagination(req.query);

    const { count, rows } = await JobOffer.findAndCountAll({
      where: { companyId: company.id },
      include: [{ model: Application, as: 'applications', attributes: ['id'] }],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    });

    const offers = rows.map(o => ({
      ...o.toJSON(),
      applications_count: o.applications ? o.applications.length : 0,
    }));

    return res.status(200).json({
      total: count,
      page,
      totalPages: Math.ceil(count / limit),
      offers,
    });
  } catch (error) {
    next(error);
  }
};

const toggleOfferStatus = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findOne({ where: { userId: req.user.id } });

    if (!company) {
      return res.status(404).json({ message: 'Perfil no encontrado.' });
    }

    const offer = await JobOffer.findByPk(req.params.id);

    if (!offer || offer.companyId !== company.id) {
      return res.status(404).json({ message: 'Oferta no encontrada.' });
    }

    const newStatus = !offer.isActive;

    if (!newStatus) {
      // Pausando: cerrar postulaciones activas
      await Application.update(
        { status: 'closed' },
        { where: { jobOfferId: offer.id, status: ['sent', 'reviewing', 'interview'] } }
      );
    }

    await offer.update({ isActive: newStatus });

    const action = newStatus ? 'reactivada' : 'pausada';
    return res.status(200).json({ message: `Oferta ${action} exitosamente.`, offer });
  } catch (error) {
    next(error);
  }
};

const searchCandidates = async (req, res, next) => {
  try {
    const { career, studyYear, city, availability } = req.query;
    const { page, limit, offset } = parsePagination(req.query);

    const where = {};

    if (career) where.career = { [Op.iLike]: `%${career}%` };
    if (studyYear) {
      const parsed = parseInt(studyYear);
      if (!isNaN(parsed) && parsed > 0) where.studyYear = parsed;
    }
    if (city) where.city = { [Op.iLike]: `%${city}%` };
    if (availability && VALID_AVAILABILITIES.includes(availability)) where.availability = availability;

    const { count, rows } = await StudentProfile.findAndCountAll({
      where,
      attributes: ['id', 'firstName', 'lastName', 'career', 'studyYear', 'city', 'availability', 'institution', 'bio'],
      include: [{ model: User, as: 'user', attributes: ['email'] }],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    });

    return res.status(200).json({
      total: count,
      page,
      totalPages: Math.ceil(count / limit),
      candidates: rows,
    });
  } catch (error) {
    next(error);
  }
};

const uploadLogo = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No se proporcionó ningún archivo.' });
    }

    const fileType = await fileTypeFromFile(req.file.path);
    if (!fileType || !ALLOWED_IMAGE_TYPES.includes(fileType.mime)) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'El archivo no es una imagen válida.' });
    }

    const profile = await CompanyProfile.findOne({ where: { userId: req.user.id } });

    if (!profile) {
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ message: 'Perfil no encontrado.' });
    }

    if (profile.logoPath) {
      try { fs.unlinkSync(profile.logoPath); } catch (_) {}
    }

    await profile.update({ logoPath: req.file.path });

    return res.status(200).json({ message: 'Logo subido exitosamente.' });
  } catch (error) {
    if (req.file) try { fs.unlinkSync(req.file.path); } catch (_) {}
    next(error);
  }
};

module.exports = { getProfile, updateProfile, getMyOffers, toggleOfferStatus, searchCandidates, uploadLogo };