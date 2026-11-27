const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const c = require('../controllers/authController');

const password = body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
  .matches(/[A-Za-z]/).withMessage('Password needs a letter').matches(/\d/).withMessage('Password needs a number');
const phone = body('phone').matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit mobile number');

router.post('/register', validate([
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 80 }),
  body('email').trim().isEmail().withMessage('Enter a valid email').normalizeEmail(), phone, password,
]), c.register);
router.post('/login', validate([body('email').trim().isEmail().normalizeEmail(), body('password').notEmpty()]), c.login);
router.post('/logout', c.logout);
router.get('/me', protect, c.me);
router.patch('/me', protect, validate([
  body('name').optional().trim().notEmpty(), body('phone').optional().matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit mobile number'),
  body('newPassword').optional().isLength({ min: 8 }).withMessage('New password must be at least 8 characters').matches(/\d/).withMessage('New password needs a number'),
]), c.updateMe);

module.exports = router;
