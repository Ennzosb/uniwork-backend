const { Report } = require('../models');

const createReport = async (req, res, next) => {
  try {
    const { type, targetId, reason } = req.body;

    if (type === 'user' && parseInt(targetId) === req.user.id) {
      return res.status(400).json({ message: 'No podés reportarte a vos mismo.' });
    }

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