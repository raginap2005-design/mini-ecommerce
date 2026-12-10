const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const controller = require('../controllers/orderController');
const { authenticate, authorize } = require('../middleware/auth');

router.post('/', authenticate, authorize('user'), [
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.product_id').isInt({ gt: 0 }).withMessage('Valid product ID is required'),
  body('items.*.quantity').isInt({ gt: 0 }).withMessage('Quantity must be greater than zero')
], validate, controller.create);
router.get('/my-orders', authenticate, authorize('user'), controller.getMyOrders);
router.get('/', authenticate, authorize('admin'), controller.getAll);
router.get('/:id', authenticate, controller.getById);
router.put('/:id/status', authenticate, authorize('admin'), [
  body('status').isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled']).withMessage('Invalid order status')
], validate, controller.updateStatus);

module.exports = router;
