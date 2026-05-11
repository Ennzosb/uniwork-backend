const { CompanyProfile, User, JobOffer, StudentProfile } = require('../models');
const { Op } = require('sequelize');
const { fileTypeFromFile } = require('file-type');
const fs = require('fs');
const parsePagination = require('../middlewares/pagination.helper');

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const getProfile = async (req, res, next) => {
  try {
    const profile = await CompanyProfile.findOne({
      where: { userId: req.user.id },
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
    const { companyName, description, industry, city, website, contactEmail } = req.body;

    const profile = await CompanyProfile.findOne({ where: { userId: req.user.id } });

    if (!profile) {
      return res.status(404).json({ message: 'Perfil no encontrado.' });
    }

    await profile.update({ companyName, description, industry, city, website, contactEmail });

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
      order: [['createdAt', 'DESC']],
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

const searchCandidates = async (req, res, next) => {
  try {
    const { career, studyYear, city, availability } = req.query;
    const { page, limit, offset } = parsePagination(req.query);

    const where = {};

    if (career) where.career = { [Op.iLike]: `%${career}%` };
    if (studyYear) where.studyYear = parseInt(studyYear);
    if (city) where.city = { [Op.iLike]: `%${city}%` };
    if (availability) where.availability = availability;

    const { count, rows } = await StudentProfile.findAndCountAll({
      where,
      attributes: ['id', 'firstName', 'lastName', 'career', 'studyYear', 'city', 'availability', 'institution', 'bio'],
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

    // Validar magic bytes reales del archivo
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

    // Eliminar logo anterior si existe
    if (profile.logoPath) {
      try { fs.unlinkSync(profile.logoPath); } catch (_) {}
    }

    await profile.update({ logoPath: req.file.path });

    return res.status(200).json({
      message: 'Logo subido exitosamente.',
      logoPath: req.file.path,
    });
  } catch (error) {
    if (req.file) try { fs.unlinkSync(req.file.path); } catch (_) {}
    next(error);
  }
};

module.exports = { getProfile, updateProfile, getMyOffers, searchCandidates, uploadLogo };