const { Router } = require('express');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { list, getById, create, update, remove } = require('../controllers/transactions');

const router = Router();

const DIRECTIONS = ['INCOME', 'EXPENSE'];

const createValidation = [
  body('contactId').isUUID().withMessage('无效的联系人ID'),
  body('eventId').optional({ nullable: true }).isUUID().withMessage('无效的事件ID'),
  body('direction').isIn(DIRECTIONS).withMessage('方向必须为 INCOME 或 EXPENSE'),
  body('amount').isFloat({ gt: 0 }).withMessage('金额必须为正数'),
  body('currency').optional().isLength({ min: 3, max: 3 }).withMessage('货币代码为3位'),
  body('date').isISO8601().withMessage('无效的日期格式'),
  body('reason').optional({ nullable: true }).trim(),
  body('isReciprocated').optional().isBoolean().withMessage('还礼标记必须为布尔值'),
  body('notes').optional({ nullable: true }).trim(),
];

const updateValidation = [
  body('contactId').optional().isUUID(),
  body('eventId').optional({ nullable: true }).isUUID(),
  body('direction').optional().isIn(DIRECTIONS),
  body('amount').optional().isFloat({ gt: 0 }),
  body('currency').optional().isLength({ min: 3, max: 3 }),
  body('date').optional().isISO8601(),
  body('reason').optional({ nullable: true }).trim(),
  body('isReciprocated').optional().isBoolean(),
  body('notes').optional({ nullable: true }).trim(),
];

const idValidation = [param('id').isUUID().withMessage('无效的ID')];

router.use(auth);
router.get('/', list);
router.get('/:id', idValidation, validate, getById);
router.post('/', createValidation, validate, create);
router.put('/:id', [...idValidation, ...updateValidation], validate, update);
router.delete('/:id', idValidation, validate, remove);

module.exports = router;
