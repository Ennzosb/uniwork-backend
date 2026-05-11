const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { getStats, getUsers, toggleUserStatus, deleteUser, verifyCompany, getReports, resolveReport, getAllOffers, deleteOffer, toggleOfferFeatured } = require('../controllers/admin.controller');

router.get('/stats', authenticate, authorize('admin'), getStats);
router.get('/users', authenticate, authorize('admin'), getUsers);
router.put('/users/:id/toggle-status', authenticate, authorize('admin'), toggleUserStatus);
router.delete('/users/:id', authenticate, authorize('admin'), deleteUser);
router.put('/companies/:id/verify', authenticate, authorize('admin'), verifyCompany);
router.get('/reports', authenticate, authorize('admin'), getReports);
router.put('/reports/:id', authenticate, authorize('admin'), resolveReport);
router.get('/offers', authenticate, authorize('admin'), getAllOffers);
router.delete('/offers/:id', authenticate, authorize('admin'), deleteOffer);
router.put('/offers/:id/featured', authenticate, authorize('admin'), toggleOfferFeatured);

module.exports = router;