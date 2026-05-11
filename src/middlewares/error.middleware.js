const errorHandler = (err, req, res, next) => {
  if (process.env.NODE_ENV !== 'production') {
    console.error(err.stack);
  } else {
    console.error(`[ERROR] ${err.message}`);
  }

  // Errores de Sequelize: no revelar detalles internos al cliente
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ message: 'Ya existe un registro con esos datos.' });
  }

  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({ message: 'Datos inválidos.' });
  }

  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({ message: 'Referencia inválida.' });
  }

  if (
    err.name === 'SequelizeDatabaseError' ||
    err.name === 'SequelizeConnectionError' ||
    err.name === 'SequelizeConnectionRefusedError' ||
    err.name === 'SequelizeTimeoutError'
  ) {
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }

  // Errores de Multer
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ message: 'El archivo supera el tamaño máximo permitido.' });
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({ message: 'Campo de archivo inesperado.' });
  }

  // Errores de JWT
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ message: 'Token inválido o expirado.' });
  }

  const status = err.status || 500;
  const message = status === 500 ? 'Error interno del servidor.' : err.message;

  res.status(status).json({ message });
};

module.exports = errorHandler;