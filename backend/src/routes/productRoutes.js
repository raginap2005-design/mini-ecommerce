const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const controller = require('../controllers/productController');
const { authenticate, authorize } = require('../middleware/auth');

const productValidation = [
  body('name').trim().isLength({ min: 2, max: 150 }).withMessage('Product name must be 2-150 characters'),
  body('description').optional().isString().isLength({ max: 4000 }).withMessage('Description must be 4000 characters or fewer'),
  body('price').isFloat({ gt: 0 }).withMessage('Price must be greater than zero'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be zero or greater'),
  body('category_id').isInt({ gt: 0 }).withMessage('Valid category is required')
];

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', authenticate, authorize('admin'), upload.single('image'), productValidation, validate, controller.create);
router.put('/:id', authenticate, authorize('admin'), upload.single('image'), productValidation, validate, controller.update);
router.delete('/:id', authenticate, authorize('admin'), controller.remove);

module.exports = router;
