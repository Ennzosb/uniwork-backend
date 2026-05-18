const express = require('express');
const router = express.Router();
const Joi = require('joi');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { getProfile, updateProfile, uploadCV, uploadAvatar } = require('../controllers/student.controller');
const { StudentProfile, Application, CompanyProfile } = require('../models');

const MIME_TO_EXT = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const cvStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../../uploads/cvs/')),
  filename: (req, file, cb) => {
    const ext = MIME_TO_EXT[file.mimetype] || '.pdf';
    cb(null, `${req.user.id}-${Date.now()}${ext}`);
  },
});

const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../../uploads/avatars/')),
  filename: (req, file, cb) => {
    const ext = MIME_TO_EXT[file.mimetype] || '.jpg';
    cb(null, `avatar-${req.user.id}-${Date.now()}${ext}`);
  },
});

const uploadCV_multer = multer({
  storage: cvStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      return cb(new Error('Solo se permiten archivos PDF.'));
    }
    cb(null, true);
  },
});

const uploadAvatar_multer = multer({
  storage: avatarStorage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error('Solo se permiten imágenes JPG, PNG o WEBP.'));
    }
    cb(null, true);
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

router.get('/:studentId/cv', authenticate, authorize('company'), async (req, res, next) => {
  try {
    const company = await CompanyProfile.findOne({ where: { userId: req.user.id } });
    if (!company) return res.status(403).json({ message: 'Acceso denegado.' });

    const hasApplication = await Application.findOne({
      where: { studentId: req.params.studentId },
      include: [{ association: 'jobOffer', where: { companyId: company.id } }],
    });

    if (!hasApplication) return res.status(403).json({ message: 'No tenés acceso al CV de este estudiante.' });

    const student = await StudentProfile.findByPk(req.params.studentId);
    if (!student || !student.cvPath) {
      return res.status(404).json({ message: 'CV no disponible.' });
    }

    if (!fs.existsSync(student.cvPath)) {
      return res.status(404).json({ message: 'Archivo no encontrado.' });
    }

    const safeFilename = (student.cvFileName || 'CV.pdf')
      .replace(/[^a-zA-Z0-9_\-. ]/g, '_')
      .substring(0, 104);
    res.download(student.cvPath, safeFilename);
  } catch (error) {
    next(error);
  }
});

module.exports = router;