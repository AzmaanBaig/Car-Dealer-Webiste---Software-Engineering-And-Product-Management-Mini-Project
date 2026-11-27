const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const c = require('../controllers/inquiryController');
const { INQUIRY_TYPES, INQUIRY_STATUSES } = require('../config/constants');

router.post('/', protect, validate([
  body('vehicle').notEmpty().withMessage('Select a vehicle'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').trim().isEmail().withMessage('Enter a valid email'),
  body('phone').matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit mobile number'),
  body('type').isIn(INQUIRY_TYPES),
  body('message').trim().notEmpty().withMessage('Please write a message').isLength({ max: 2000 }),
  body('offerAmount').optional({ values: 'falsy' }).isFloat({ min: 1 }).withMessage('Offer must be a positive amount'),
]), c.create);
router.get('/my-inquiries', protect, c.myInquiries);
router.get('/', protect, authorize('manager', 'admin'), c.list);
router.patch('/:id/status', protect, authorize('manager', 'admin'), validate([body('status').optional().isIn(INQUIRY_STATUSES)]), c.updateStatus);

module.exports = router;
