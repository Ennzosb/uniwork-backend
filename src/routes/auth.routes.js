const express = require('express');
const router = express.Router();
const Joi = require('joi');
const validate = require('../middlewares/validate.middleware');
const { authenticate } = require('../middlewares/auth.middleware');
const { register, login, getMe, changePassword, deleteAccount } = require('../controllers/auth.controller');

const registerSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'El email no es válido.',
    'any.required': 'El email es requerido.',
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'La contraseña debe tener al menos 6 caracteres.',
    'any.required': 'La contraseña es requerida.',
  }),
  role: Joi.string().valid('student', 'company').required().messages({
    'any.only': 'El rol debe ser student o company.',
    'any.required': 'El rol es requerido.',
  }),
  firstName: Joi.when('role', {
    is: 'student',
    then: Joi.string().min(1).max(50).required().messages({ 'any.required': 'El nombre es requerido.' }),
  }),
  lastName: Joi.when('role', {
    is: 'student',
    then: Joi.string().min(1).max(50).required().messages({ 'any.required': 'El apellido es requerido.' }),
  }),
  companyName: Joi.when('role', {
    is: 'company',
    then: Joi.string().min(1).max(100).required().messages({ 'any.required': 'El nombre de la empresa es requerido.' }),
  }),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'El email no es válido.',
    'any.required': 'El email es requerido.',
  }),
  password: Joi.string().required().messages({
    'any.required': 'La contraseña es requerida.',
  }),
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required().messages({
    'any.required': 'La contraseña actual es requerida.',
  }),
  newPassword: Joi.string().min(6).required()
    .invalid(Joi.ref('currentPassword'))
    .messages({
      'string.min': 'La nueva contraseña debe tener al menos 6 caracteres.',
      'any.required': 'La nueva contraseña es requerida.',
      'any.invalid': 'La nueva contraseña debe ser diferente a la actual.',
    }),
});

const deleteAccountSchema = Joi.object({
  password: Joi.string().required().messages({
    'any.required': 'La contraseña es requerida para eliminar la cuenta.',
  }),
});

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.get('/me', authenticate, getMe);
router.put('/change-password', authenticate, validate(changePasswordSchema), changePassword);
router.delete('/delete-account', authenticate, validate(deleteAccountSchema), deleteAccount);

module.exports = router;