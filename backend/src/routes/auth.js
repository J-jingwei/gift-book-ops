const { Router } = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { register, login } = require('../controllers/auth');

const router = Router();

const registerValidation = [
  body('username').trim().notEmpty().withMessage('用户名不能为空'),
  body('password').isLength({ min: 8 }).withMessage('密码至少8位'),
  body('displayName').optional().trim(),
];

const loginValidation = [
  body('username').trim().notEmpty().withMessage('用户名不能为空'),
  body('password').notEmpty().withMessage('密码不能为空'),
];

router.post('/register', registerValidation, validate, register);
router.post('/login', loginValidation, validate, login);

module.exports = router;
