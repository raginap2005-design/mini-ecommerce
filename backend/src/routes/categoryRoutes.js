const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const controller = require('../controllers/categoryController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', controller.getAll);
router.post('/', authenticate, authorize('admin'), [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Category name must be 2-100 characters')
], validate, controller.create);
router.put('/:id', authenticate, authorize('admin'), [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Category name must be 2-100 characters')
], validate, controller.update);
router.delete('/:id', authenticate, authorize('admin'), controller.remove);

module.exports = router;
