const { User, StudentProfile, CompanyProfile, JobOffer, Application, Report } = require('../models');
const { Op } = require('sequelize');

const getStats = async (req, res, next) => {
  try {
    const [totalStudents, totalCompanies, totalOffers, totalApplications, pendingReports] = await Promise.all([
      User.count({ where: { role: 'student' } }),
      User.count({ where: { role: 'company' } }),
      JobOffer.count({ where: { isActive: true } }),
      Application.count(),
      Report.count({ where: { status: 'pending' } }),
    ]);

    return res.status(200).json({ totalStudents, totalCompanies, totalOffers, totalApplications, pendingReports });
  } catch (error) {
    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const where = role ? { role } : {};
    const offset = (page - 1) * limit;

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password'] },
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({ total: count, users: rows });
  } catch (error) {
    next(error);
  }
};

const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }

    await user.update({ isActive: !user.isActive });

    const action = user.isActive ? 'activada' : 'suspendida';
    return res.status(200).json({ message: `Cuenta ${action} exitosamente.` });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ message: 'No se puede eliminar un administrador.' });
    }

    await user.destroy();

    return res.status(200).json({ message: 'Usuario eliminado exitosamente.' });
  } catch (error) {
    next(error);
  }
};

const verifyCompany = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findByPk(req.params.id);

    if (!company) {
      return res.status(404).json({ message: 'Empresa no encontrada.' });
    }

    await company.update({ isVerified: true });

    return res.status(200).json({ message: 'Empresa verificada exitosamente.' });
  } catch (error) {
    next(error);
  }
};

const getReports = async (req, res, next) => {
  try {
    const { status = 'pending', page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await Report.findAndCountAll({
      where: { status },
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    return res.status(200).json({ total: count, page: parseInt(page), reports: rows });
  } catch (error) {
    next(error);
  }
};

const resolveReport = async (req, res, next) => {
  try {
    const report = await Report.findByPk(req.params.id);

    if (!report) {
      return res.status(404).json({ message: 'Reporte no encontrado.' });
    }

    await report.update({ status: req.body.status });

    return res.status(200).json({ message: 'Reporte actualizado exitosamente.' });
  } catch (error) {
    next(error);
  }
};

const getAllOffers = async (req, res, next) => {
  try {
    const { search, category, isActive, page = 1, limit = 20 } = req.query;
    const where = {};
    const offset = (page - 1) * limit;

    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
      ];
    }

    if (category) where.category = category;
    if (isActive !== undefined) where.isActive = isActive === 'true';

    const { count, rows } = await JobOffer.findAndCountAll({
      where,
      include: [{ model: CompanyProfile, as: 'company', attributes: ['companyName', 'city'] }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    return res.status(200).json({
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / limit),
      offers: rows,
    });
  } catch (error) {
    next(error);
  }
};

const deleteOffer = async (req, res, next) => {
  try {
    const offer = await JobOffer.findByPk(req.params.id);

    if (!offer) {
      return res.status(404).json({ message: 'Oferta no encontrada.' });
    }

    await offer.destroy();

    return res.status(200).json({ message: 'Oferta eliminada exitosamente.' });
  } catch (error) {
    next(error);
  }
};

const toggleOfferFeatured = async (req, res, next) => {
  try {
    const offer = await JobOffer.findByPk(req.params.id);

    if (!offer) {
      return res.status(404).json({ message: 'Oferta no encontrada.' });
    }

    await offer.update({ isFeatured: !offer.isFeatured });

    return res.status(200).json({ message: 'Estado destacado actualizado.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStats, getUsers, toggleUserStatus, deleteUser, verifyCompany, getReports, resolveReport, getAllOffers, deleteOffer, toggleOfferFeatured };