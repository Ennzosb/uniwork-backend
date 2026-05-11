const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, StudentProfile, CompanyProfile } = require('../models');

// tokenVersion incluido en el payload para permitir invalidación de tokens
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, role: user.role, tokenVersion: user.tokenVersion },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const register = async (req, res, next) => {
  try {
    const { email, password, role, firstName, lastName, companyName } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ message: 'El email ya está registrado.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password: hashedPassword, role });

    if (role === 'student') {
      await StudentProfile.create({ userId: user.id, firstName, lastName });
    } else if (role === 'company') {
      await CompanyProfile.create({ userId: user.id, companyName });
    }

    const token = generateToken(user);

    return res.status(201).json({
      message: 'Usuario registrado exitosamente.',
      token,
      user: { id: user.id, email: user.email, role: user.role },
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Credenciales inválidas.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Tu cuenta está suspendida.' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Credenciales inválidas.' });
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: 'Inicio de sesión exitoso.',
      token,
      user: { id: user.id, email: user.email, role: user.role },
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = req.user;
    let profile = null;

    if (user.role === 'student') {
      profile = await StudentProfile.findOne({ where: { userId: user.id } });
    } else if (user.role === 'company') {
      profile = await CompanyProfile.findOne({ where: { userId: user.id } });
    }

    return res.status(200).json({
      user: { id: user.id, email: user.email, role: user.role },
      profile,
    });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findByPk(req.user.id);

    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) {
      return res.status(401).json({ message: 'La contraseña actual es incorrecta.' });
    }

    // Incrementar tokenVersion invalida todos los tokens anteriores emitidos
    user.password = await bcrypt.hash(newPassword, 10);
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    // Devolver nuevo token para que la sesión actual siga activa
    const newToken = generateToken(user);

    return res.status(200).json({
      message: 'Contraseña actualizada exitosamente.',
      token: newToken,
    });
  } catch (error) {
    next(error);
  }
};

const deleteAccount = async (req, res, next) => {
  try {
    const { password } = req.body;
    const user = await User.findByPk(req.user.id);

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ message: 'Contraseña incorrecta.' });
    }

    await user.destroy();

    return res.status(200).json({ message: 'Cuenta eliminada exitosamente.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, changePassword, deleteAccount };