const express = require('express');
const router = express.Router();
const Joi = require('joi');
const multer = require('multer');
const path = require('path');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { getProfile, updateProfile, uploadCV, uploadAvatar } = require('../controllers/student.controller');

const cvStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/cvs/'),
  filename: (req, file, cb) => {
    const unique = `${req.user.id}-${Date.now()}${path.extname(file.originalname)}`;
    cb(null, unique);
  },
});

const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/avatars/'),
  filename: (req, file, cb) => {
    const unique = `avatar-${req.user.id}-${Date.now()}${path.extname(file.originalname)}`;
    cb(null, unique);
  },
});

const uploadCV_multer = multer({
  storage: cvStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten archivos PDF.'));
    }
  },
});

const uploadAvatar_multer = multer({
  storage: avatarStorage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten imágenes JPG, PNG o WEBP.'));
    }
  },
});

const updateProfileSchema = Joi.object({
  firstName: Joi.string().min(1).max(50),
  lastName: Joi.string().min(1).max(50),
  bio: Joi.string().max(500).allow('', null),
  institution: Joi.string().max(100).allow('', null),
  career: Joi.string().max(100).allow('', null),
  studyYear: Joi.number().integer().min(1).max(10).allow(null),
  city: Joi.string().max(100).allow('', null),
  availability: Joi.string().valid('morning', 'afternoon', 'night', 'full-time', 'part-time').allow(null),
}).min(1).messages({ 'object.min': 'Debe enviar al menos un campo para actualizar.' });

router.get('/profile', authenticate, authorize('student'), getProfile);
router.put('/profile', authenticate, authorize('student'), validate(updateProfileSchema), updateProfile);
router.post('/profile/cv', authenticate, authorize('student'), uploadCV_multer.single('cv'), uploadCV);
router.post('/profile/avatar', authenticate, authorize('student'), uploadAvatar_multer.single('avatar'), uploadAvatar);

module.exports = router;