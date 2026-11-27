const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const c = require('../controllers/testDriveController');
const { TEST_DRIVE_STATUSES } = require('../config/constants');

router.post('/', protect, validate([
  body('vehicle').notEmpty().withMessage('Select a vehicle'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').trim().isEmail().withMessage('Enter a valid email'),
  body('phone').matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit mobile number'),
  body('preferredDate').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Choose a valid date'),
  body('preferredTime').matches(/^\d{2}:\d{2}$/).withMessage('Choose a time'),
  body('message').optional().isLength({ max: 1000 }),
]), c.create);
router.get('/my-bookings', protect, c.myBookings);
router.patch('/:id/cancel', protect, c.cancel);
router.get('/', protect, authorize('manager', 'admin'), c.list);
router.patch('/:id/status', protect, authorize('manager', 'admin'), validate([body('status').isIn(TEST_DRIVE_STATUSES)]), c.updateStatus);

module.exports = router;
