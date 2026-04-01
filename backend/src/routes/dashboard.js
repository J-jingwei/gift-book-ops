const { Router } = require('express');
const auth = require('../middleware/auth');
const { getDashboard } = require('../controllers/dashboard');

const router = Router();

router.use(auth);
router.get('/', getDashboard);

module.exports = router;
