const { Router } = require('express');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { list, getById, create, update, remove } = require('../controllers/events');

const router = Router();

const EVENT_TYPES = ['WEDDING', 'FUNERAL', 'BIRTHDAY', 'FULL_MOON', 'GRADUATION', 'OTHER'];

const eventValidation = [
  body('title').trim().notEmpty().withMessage('事件名称不能为空'),
  body('eventType').optional().isIn(EVENT_TYPES).withMessage('无效的事件类型'),
  body('eventDate').isISO8601().withMessage('无效的日期格式'),
  body('description').optional({ nullable: true }).trim(),
];

const idValidation = [param('id').isUUID().withMessage('无效的ID')];

router.use(auth);
router.get('/', list);
router.get('/:id', idValidation, validate, getById);
router.post('/', eventValidation, validate, create);
router.put('/:id', [...idValidation, ...eventValidation], validate, update);
router.delete('/:id', idValidation, validate, remove);

module.exports = router;
