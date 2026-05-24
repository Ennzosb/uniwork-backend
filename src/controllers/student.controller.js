const { StudentProfile, User } = require('../models');
const { fileTypeFromFile } = require('file-type');
const fs = require('fs');
const path = require('path');

const ALLOWED_CV_TYPES = ['application/pdf'];
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const sanitizeFilename = (name) => {
  const ext = path.extname(name).toLowerCase();
  const base = path.basename(name, ext)
    .replace(/[^a-zA-Z0-9_\-. ]/g, '_')
    .substring(0, 100);
  return `${base}${ext}`;
};

const getProfile = async (req, res, next) => {
  try {
    const profile = await StudentProfile.findOne({
      where: { userId: req.user.id },
      attributes: { exclude: ['cvPath', 'avatarPath'] },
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
    const profile = await StudentProfile.findOne({ where: { userId: req.user.id } });

    if (!profile) {
      return res.status(404).json({ message: 'Perfil no encontrado.' });
    }

    const ALLOWED_UPDATE_FIELDS = ['firstName', 'lastName', 'bio', 'institution', 'career', 'studyYear', 'city', 'availability'];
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

const uploadCV = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No se proporcionó ningún archivo.' });
    }

    const fileType = await fileTypeFromFile(req.file.path);
    if (!fileType || !ALLOWED_CV_TYPES.includes(fileType.mime)) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'El archivo no es un PDF válido.' });
    }

    const profile = await StudentProfile.findOne({ where: { userId: req.user.id } });

    if (!profile) {
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ message: 'Perfil no encontrado.' });
    }

    if (profile.cvPath) {
      try { fs.unlinkSync(profile.cvPath); } catch (_) {}
    }

    const safeName = sanitizeFilename(req.file.originalname);

    await profile.update({
      cvFileName: safeName,
      cvPath: req.file.path,
    });

    return res.status(200).json({
      message: 'CV subido exitosamente.',
      cvFileName: safeName,
    });
  } catch (error) {
    if (req.file) try { fs.unlinkSync(req.file.path); } catch (_) {}
    next(error);
  }
};

const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No se proporcionó ningún archivo.' });
    }

    const fileType = await fileTypeFromFile(req.file.path);
    if (!fileType || !ALLOWED_IMAGE_TYPES.includes(fileType.mime)) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'El archivo no es una imagen válida.' });
    }

    const profile = await StudentProfile.findOne({ where: { userId: req.user.id } });

    if (!profile) {
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ message: 'Perfil no encontrado.' });
    }

    if (profile.avatarPath) {
      try { fs.unlinkSync(profile.avatarPath); } catch (_) {}
    }

    await profile.update({ avatarPath: req.file.path });

    return res.status(200).json({
      message: 'Avatar subido exitosamente.',
    });
  } catch (error) {
    if (req.file) try { fs.unlinkSync(req.file.path); } catch (_) {}
    next(error);
  }
};

module.exports = { getProfile, updateProfile, uploadCV, uploadAvatar };