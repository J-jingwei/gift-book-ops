const { Router } = require('express');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { list, getById, create, update, remove } = require('../controllers/contacts');

const router = Router();

const RELATIONSHIPS = ['FAMILY', 'FRIEND', 'COLLEAGUE', 'NEIGHBOR', 'OTHER'];

const contactValidation = [
  body('name').trim().notEmpty().withMessage('姓名不能为空'),
  body('phone').optional({ nullable: true }).trim(),
  body('address').optional({ nullable: true }).trim(),
  body('relationship').optional().isIn(RELATIONSHIPS).withMessage('无效的关系类型'),
  body('region').optional({ nullable: true }).trim(),
  body('notes').optional({ nullable: true }).trim(),
];

const idValidation = [param('id').isUUID().withMessage('无效的ID')];

router.use(auth);
router.get('/', list);
router.get('/:id', idValidation, validate, getById);
router.post('/', contactValidation, validate, create);
router.put('/:id', [...idValidation, ...contactValidation], validate, update);
router.delete('/:id', idValidation, validate, remove);

module.exports = router;
