const path = require('path');
const { StudentProfile, User } = require('../models');

const getProfile = async (req, res, next) => {
  try {
    const profile = await StudentProfile.findOne({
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
    const { firstName, lastName, bio, institution, career, studyYear, city, availability } = req.body;

    const profile = await StudentProfile.findOne({ where: { userId: req.user.id } });

    if (!profile) {
      return res.status(404).json({ message: 'Perfil no encontrado.' });
    }

    await profile.update({ firstName, lastName, bio, institution, career, studyYear, city, availability });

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

    const profile = await StudentProfile.findOne({ where: { userId: req.user.id } });

    if (!profile) {
      return res.status(404).json({ message: 'Perfil no encontrado.' });
    }

    await profile.update({
      cvFileName: req.file.originalname,
      cvPath: req.file.path,
    });

    return res.status(200).json({ message: 'CV subido exitosamente.', cvFileName: req.file.originalname });
  } catch (error) {
    next(error);
  }
};

const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No se proporcionó ningún archivo.' });
    }

    const profile = await StudentProfile.findOne({ where: { userId: req.user.id } });

    if (!profile) {
      return res.status(404).json({ message: 'Perfil no encontrado.' });
    }

    await profile.update({ avatarPath: req.file.path });

    return res.status(200).json({ message: 'Avatar subido exitosamente.', avatarPath: req.file.path });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile, uploadCV, uploadAvatar };