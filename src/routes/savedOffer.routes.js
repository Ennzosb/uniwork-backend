const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { saveOffer, unsaveOffer, getSavedOffers } = require('../controllers/savedOffer.controller');

router.get('/', authenticate, authorize('student'), getSavedOffers);
router.post('/:id', authenticate, authorize('student'), saveOffer);
router.delete('/:id', authenticate, authorize('student'), unsaveOffer);

module.exports = router;