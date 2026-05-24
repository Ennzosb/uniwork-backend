const express = require('express');
const router = express.Router();
const Joi = require('joi');
const rateLimit = require('express-rate-limit');
const validate = require('../middlewares/validate.middleware');
const { authenticate } = require('../middlewares/auth.middleware');
const { register, login, getMe, changePassword, changeEmail, deleteAccount, logout } = require('../controllers/auth.controller');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Demasiados intentos. Intentá de nuevo en 15 minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const passwordPolicy = Joi.string()
  .min(8)
  .max(128)
  .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/)
  .required()
  .messages({
    'string.min': 'La contraseña debe tener al menos 8 caracteres.',
    'string.max': 'La contraseña no puede superar los 128 caracteres.',
    'string.pattern.base': 'La contraseña debe tener mayúsculas, minúsculas, un número y un símbolo.',
    'any.required': 'La contraseña es requerida.',
  });

const registerSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'El email no es válido.',
    'any.required': 'El email es requerido.',
  }),
  password: passwordPolicy,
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
  newPassword: passwordPolicy
    .invalid(Joi.ref('currentPassword'))
    .messages({
      'string.min': 'La nueva contraseña debe tener al menos 8 caracteres.',
      'string.pattern.base': 'La nueva contraseña debe tener mayúsculas, minúsculas, un número y un símbolo.',
      'any.required': 'La nueva contraseña es requerida.',
      'any.invalid': 'La nueva contraseña debe ser diferente a la actual.',
    }),
});

const changeEmailSchema = Joi.object({
  newEmail: Joi.string().email().required().messages({
    'string.email': 'El email no es válido.',
    'any.required': 'El nuevo email es requerido.',
  }),
  password: Joi.string().required().messages({
    'any.required': 'La contraseña es requerida.',
  }),
});

const deleteAccountSchema = Joi.object({
  password: Joi.string().required().messages({
    'any.required': 'La contraseña es requerida para eliminar la cuenta.',
  }),
});

router.post('/register', loginLimiter, validate(registerSchema), register);
router.post('/login', loginLimiter, validate(loginSchema), login);
router.get('/me', authenticate, getMe);
router.post('/logout', authenticate, logout);
router.put('/change-password', authenticate, validate(changePasswordSchema), changePassword);
router.put('/change-email', authenticate, validate(changeEmailSchema), changeEmail);
router.delete('/delete-account', authenticate, validate(deleteAccountSchema), deleteAccount);

module.exports = router;