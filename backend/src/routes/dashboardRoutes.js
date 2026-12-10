const router = require('express').Router();
const controller = require('../controllers/dashboardController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, authorize('admin'), controller.summary);

module.exports = router;
