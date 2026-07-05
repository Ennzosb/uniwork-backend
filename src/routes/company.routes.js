const express = require('express');
const router = express.Router();
const Joi = require('joi');
const multer = require('multer');
const path = require('path');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { getProfile, updateProfile, getMyOffers, toggleOfferStatus, searchCandidates, uploadLogo } = require('../controllers/company.controller');

const MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const logoStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../../uploads/logos/')),
  filename: (req, file, cb) => {
    const ext = MIME_TO_EXT[file.mimetype] || '.jpg';
    cb(null, `logo-${req.user.id}-${Date.now()}${ext}`);
  },
});

const uploadLogo_multer = multer({
  storage: logoStorage,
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
  companyName: Joi.string().min(1).max(100),
  description: Joi.string().max(1000).allow('', null),
  industry: Joi.string().max(100).allow('', null),
  website: Joi.string().uri({ scheme: ['http', 'https'] }).max(255).allow('', null).messages({
    'string.uri': 'El sitio web debe ser una URL válida (http o https).',
  }),
  city: Joi.string().max(100).allow('', null),
  contactEmail: Joi.string().email().max(100).allow('', null).messages({
    'string.email': 'El email de contacto no es válido.',
  }),
}).min(1).messages({ 'object.min': 'Debe enviar al menos un campo para actualizar.' });

router.get('/profile', authenticate, authorize('company'), getProfile);
router.put('/profile', authenticate, authorize('company'), validate(updateProfileSchema), updateProfile);
router.post('/profile/logo', authenticate, authorize('company'), uploadLogo_multer.single('logo'), uploadLogo);
router.get('/my-offers', authenticate, authorize('company'), getMyOffers);
router.put('/offers/:id/toggle', authenticate, authorize('company'), toggleOfferStatus);
router.get('/candidates', authenticate, authorize('company'), searchCandidates);

module.exports = router;