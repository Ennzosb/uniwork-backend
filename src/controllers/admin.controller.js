const { User, StudentProfile, CompanyProfile, JobOffer, Application, Report } = require('../models');
const { Op } = require('sequelize');
const parsePagination = require('../middlewares/pagination.helper');

const VALID_ROLES = ['student', 'company', 'admin'];
const VALID_CATEGORIES = ['flexible', 'internship'];

const getStats = async (req, res, next) => {
  try {
    const [totalStudents, totalCompanies, totalOffers, totalApplications, pendingReports, verifiedCompanies] = await Promise.all([
      User.count({ where: { role: 'student', isActive: true } }),
      User.count({ where: { role: 'company', isActive: true } }),
      JobOffer.count({ where: { isActive: true } }),
      Application.count(),
      Report.count({ where: { status: 'pending' } }),
      CompanyProfile.count({
        where: { isVerified: true },
        include: [{ model: User, as: 'user', where: { isActive: true }, attributes: [] }],
      }),
    ]);

    const totalUsers = totalStudents + totalCompanies;
    const pendingCompanies = totalCompanies - verifiedCompanies;

    return res.status(200).json({
      totalUsers,
      totalStudents,
      totalCompanies,
      verifiedCompanies,
      pendingCompanies,
      totalOffers,
      totalApplications,
      pendingReports,
    });
  } catch (error) {
    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    const { page, limit, offset } = parsePagination(req.query);

    const where = { isActive: true };
    if (role) {
      if (!VALID_ROLES.includes(role)) {
        return res.status(400).json({ message: 'Rol inválido.' });
      }
      where.role = role;
    }

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password'] },
      include: [
        { model: CompanyProfile, as: 'companyProfile', attributes: ['companyName', 'isVerified'] },
        { model: StudentProfile, as: 'studentProfile', attributes: ['firstName', 'lastName'] },
      ],
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({ total: count, page, totalPages: Math.ceil(count / limit), users: rows });
  } catch (error) {
    next(error);
  }
};

const toggleUserStatus = async (req, res, next) => {
  try {
    if (parseInt(req.params.id) === req.user.id) {
      return res.status(400).json({ message: 'No podés modificar tu propia cuenta.' });
    }

    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ message: 'No podés suspender a otro administrador.' });
    }

    const newStatus = !user.isActive;

    if (!newStatus) {
      user.tokenVersion = (user.tokenVersion || 0) + 1;
    }

    user.isActive = newStatus;
    await user.save();

    const action = newStatus ? 'activada' : 'suspendida';
    return res.status(200).json({ message: `Cuenta ${action} exitosamente.` });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    if (parseInt(req.params.id) === req.user.id) {
      return res.status(400).json({ message: 'No podés eliminar tu propia cuenta.' });
    }

    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ message: 'No se puede eliminar un administrador.' });
    }

    user.isActive = false;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    if (user.role === 'company') {
      const company = await CompanyProfile.findOne({ where: { userId: user.id } });
      if (company) {
        await JobOffer.update({ isActive: false }, { where: { companyId: company.id, isActive: true } });
      }
    }

    return res.status(200).json({ message: 'Usuario eliminado exitosamente.' });
  } catch (error) {
    next(error);
  }
};

const verifyCompany = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, {
      include: [{ model: CompanyProfile, as: 'companyProfile' }],
    });

    if (!user || !user.companyProfile) {
      return res.status(404).json({ message: 'Empresa no encontrada.' });
    }

    await user.companyProfile.update({ isVerified: true });

    return res.status(200).json({ message: 'Empresa verificada exitosamente.' });
  } catch (error) {
    next(error);
  }
};

const getReports = async (req, res, next) => {
  try {
    const { status = 'pending' } = req.query;
    const { page, limit, offset } = parsePagination(req.query);

    const VALID_STATUSES = ['pending', 'resolved', 'dismissed'];
    const safeStatus = VALID_STATUSES.includes(status) ? status : 'pending';

    const { count, rows } = await Report.findAndCountAll({
      where: { status: safeStatus },
      include: [{ model: JobOffer, as: 'offer', attributes: ['id', 'title'] }],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    });

    return res.status(200).json({ total: count, page, totalPages: Math.ceil(count / limit), reports: rows });
  } catch (error) {
    next(error);
  }
};

const resolveReport = async (req, res, next) => {
  try {
    const VALID_STATUSES = ['resolved', 'dismissed'];

    if (!VALID_STATUSES.includes(req.body.status)) {
      return res.status(400).json({ message: 'Estado inválido. Debe ser resolved o dismissed.' });
    }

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
    const { search, category, isActive } = req.query;
    const { page, limit, offset } = parsePagination(req.query);
    const where = {};
    const companyWhere = search ? { companyName: { [Op.iLike]: `%${search}%` } } : undefined;

    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    if (category) {
      if (!VALID_CATEGORIES.includes(category)) {
        return res.status(400).json({ message: 'Categoría inválida.' });
      }
      where.category = category;
    }

    // Buscar por título O por empresa
    const includeCompany = {
      model: CompanyProfile,
      as: 'company',
      attributes: ['companyName', 'city'],
    };

    if (search) {
      // Traemos todas las companyIds que coincidan con el search
      const matchingCompanies = await CompanyProfile.findAll({
        where: { companyName: { [Op.iLike]: `%${search}%` } },
        attributes: ['id'],
      });
      const companyIds = matchingCompanies.map(c => c.id);

      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        ...(companyIds.length > 0 ? [{ companyId: { [Op.in]: companyIds } }] : []),
      ];
    }

    const { count, rows } = await JobOffer.findAndCountAll({
      where,
      include: [includeCompany],
      order: [['isFeatured', 'DESC'], ['createdAt', 'DESC']],
      limit,
      offset,
    });

    return res.status(200).json({
      total: count,
      page,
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

    await offer.update({ isActive: false });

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