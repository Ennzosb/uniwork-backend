const jwt = require('jsonwebtoken');
const { User } = require('../models');

const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token no proporcionado.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id);

    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Usuario no autorizado.' });
    }

    // Si tokenVersion no coincide, el token fue invalidado (cambio de contraseña, etc.)
    if (decoded.tokenVersion !== user.tokenVersion) {
      return res.status(401).json({ message: 'Sesión expirada. Iniciá sesión nuevamente.' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token inválido o expirado.' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'No tenés permisos para realizar esta acción.' });
    }
    next();
  };
};

module.exports = { authenticate, authorize };