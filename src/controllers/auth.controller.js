const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, StudentProfile, CompanyProfile } = require('../models');
const { sequelize } = require('../models');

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
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ where: { email: normalizedEmail } });
    if (existingUser) {
      return res.status(409).json({ message: 'El email ya está registrado.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await sequelize.transaction(async (t) => {
      const user = await User.create(
        { email: normalizedEmail, password: hashedPassword, role },
        { transaction: t }
      );

      if (role === 'student') {
        await StudentProfile.create(
          { userId: user.id, firstName, lastName },
          { transaction: t }
        );
      } else if (role === 'company') {
        await CompanyProfile.create(
          { userId: user.id, companyName },
          { transaction: t }
        );
      }

      return user;
    });

    const token = generateToken(result);

    return res.status(201).json({
      message: 'Usuario registrado exitosamente.',
      token,
      user: { id: result.id, email: result.email, role: result.role },
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ where: { email: normalizedEmail } });
    if (!user) {
      return res.status(401).json({ message: 'Credenciales inválidas.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Cuenta suspendida. Contactá al administrador.' });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ message: 'Credenciales inválidas.' });
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: 'Login exitoso.',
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
      profile = await StudentProfile.findOne({
        where: { userId: user.id },
        attributes: { exclude: ['cvPath', 'avatarPath'] },
      });
    } else if (user.role === 'company') {
      profile = await CompanyProfile.findOne({
        where: { userId: user.id },
        attributes: { exclude: ['logoPath'] },
      });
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

    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }

    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) {
      return res.status(401).json({ message: 'La contraseña actual es incorrecta.' });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    const newToken = generateToken(user);

    return res.status(200).json({
      message: 'Contraseña actualizada exitosamente.',
      token: newToken,
    });
  } catch (error) {
    next(error);
  }
};

const changeEmail = async (req, res, next) => {
  try {
    const { newEmail, password } = req.body;
    const normalizedEmail = newEmail.toLowerCase().trim();
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ message: 'Contraseña incorrecta.' });
    }

    const existing = await User.findOne({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({ message: 'El email ya está en uso.' });
    }

    user.email = normalizedEmail;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    const newToken = generateToken(user);

    return res.status(200).json({
      message: 'Email actualizado exitosamente.',
      token: newToken,
      user: { id: user.id, email: user.email, role: user.role },
    });
  } catch (error) {
    next(error);
  }
};

const deleteAccount = async (req, res, next) => {
  try {
    const { password } = req.body;
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ message: 'Los administradores no pueden eliminar su propia cuenta.' });
    }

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

const logout = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }

    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    return res.status(200).json({ message: 'Sesión cerrada exitosamente.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, changePassword, changeEmail, deleteAccount, logout };