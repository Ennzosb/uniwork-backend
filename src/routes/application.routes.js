const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { apply, getMyApplications, getOfferApplications, updateApplicationStatus } = require('../controllers/application.controller');

const applySchema = Joi.object({
  coverLetter: Joi.string().max(2000).allow('', null).messages({
    'string.max': 'La carta de presentación no puede superar los 2000 caracteres.',
  }),
});

const updateStatusSchema = Joi.object({
  status: Joi.string().valid('pending', 'reviewing', 'accepted', 'rejected').required().messages({
    'any.only': 'El estado debe ser pending, reviewing, accepted o rejected.',
    'any.required': 'El estado es requerido.',
  }),
});

router.post('/offers/:id/apply', authenticate, authorize('student'), validate(applySchema), apply);
router.get('/my', authenticate, authorize('student'), getMyApplications);
router.get('/offers/:id', authenticate, authorize('company'), getOfferApplications);
router.put('/offers/:id/applications/:applicationId', authenticate, authorize('company'), validate(updateStatusSchema), updateApplicationStatus);

module.exports = router;