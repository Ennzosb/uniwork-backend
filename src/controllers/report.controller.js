const { Report } = require('../models');

const createReport = async (req, res, next) => {
  try {
    const { type, targetId, reason } = req.body;

    const report = await Report.create({
      reportedBy: req.user.id,
      type,
      targetId,
      reason,
    });

    return res.status(201).json({ message: 'Reporte enviado exitosamente.', report });
  } catch (error) {
    next(error);
  }
};

module.exports = { createReport };