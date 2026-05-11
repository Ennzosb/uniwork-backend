const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { authenticate } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { createReport } = require('../controllers/report.controller');

const createReportSchema = Joi.object({
  type: Joi.string().valid('offer', 'user').required().messages({
    'any.only': 'El tipo debe ser offer o user.',
    'any.required': 'El tipo es requerido.',
  }),
  targetId: Joi.number().integer().required().messages({
    'any.required': 'El ID del objetivo es requerido.',
  }),
  reason: Joi.string().min(10).max(500).required().messages({
    'string.min': 'El motivo debe tener al menos 10 caracteres.',
    'any.required': 'El motivo es requerido.',
  }),
});

router.post('/', authenticate, validate(createReportSchema), createReport);

module.exports = router;