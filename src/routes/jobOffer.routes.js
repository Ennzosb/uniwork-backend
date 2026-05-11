const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { createOffer, getOffers, getOfferById, updateOffer, deleteOffer } = require('../controllers/jobOffer.controller');

const offerSchema = Joi.object({
  title: Joi.string().min(3).max(100).required().messages({
    'any.required': 'El título es requerido.',
    'string.min': 'El título debe tener al menos 3 caracteres.',
  }),
  description: Joi.string().min(10).max(5000).required().messages({
    'any.required': 'La descripción es requerida.',
    'string.min': 'La descripción debe tener al menos 10 caracteres.',
  }),
  city: Joi.string().max(100).allow('', null),
  modality: Joi.string().valid('presential', 'remote', 'hybrid').required().messages({
    'any.only': 'La modalidad debe ser presential, remote o hybrid.',
    'any.required': 'La modalidad es requerida.',
  }),
  schedule: Joi.string().valid('full-time', 'part-time').required().messages({
    'any.only': 'El horario debe ser full-time o part-time.',
    'any.required': 'El horario es requerido.',
  }),
  category: Joi.string().valid('flexible', 'internship').required().messages({
    'any.only': 'La categoría debe ser flexible o internship.',
    'any.required': 'La categoría es requerida.',
  }),
  salary: Joi.string().max(50).allow('', null),
  tags: Joi.array().items(Joi.string().max(30)).max(10),
  acceptsNoExperience: Joi.boolean(),
  acceptsStudents: Joi.boolean(),
  expiresAt: Joi.date().min('now').allow(null).messages({
    'date.min': 'La fecha de expiración debe ser futura.',
  }),
});

const updateOfferSchema = offerSchema.fork(
  ['title', 'description', 'modality', 'schedule', 'category'],
  (field) => field.optional()
).min(1).messages({ 'object.min': 'Debe enviar al menos un campo para actualizar.' });

router.get('/', getOffers);
router.get('/:id', getOfferById);
router.post('/', authenticate, authorize('company'), validate(offerSchema), createOffer);
router.put('/:id', authenticate, authorize('company'), validate(updateOfferSchema), updateOffer);
router.delete('/:id', authenticate, authorize('company'), deleteOffer);

module.exports = router;