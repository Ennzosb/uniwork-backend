const validate = (schema) => {
  return (req, res, next) => {
    const body = req.body || {}

    const { error, value } = schema.validate(body, {
      abortEarly: false,
      allowUnknown: false,
      stripUnknown: true,
    });

    if (error) {
      const messages = error.details.map((detail) => detail.message);
      return res.status(400).json({ message: 'Datos inválidos.', errors: messages });
    }

    req.body = value;
    next();
  };
};

module.exports = validate;