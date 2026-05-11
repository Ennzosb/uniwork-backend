const errorHandler = (err, req, res, next) => {
  // Solo loguear stack trace en desarrollo
  if (process.env.NODE_ENV !== 'production') {
    console.error(err.stack);
  } else {
    console.error(`[ERROR] ${err.message}`);
  }

  const status = err.status || 500;
  const message = err.message || 'Error interno del servidor.';

  res.status(status).json({ message });
};

module.exports = errorHandler;