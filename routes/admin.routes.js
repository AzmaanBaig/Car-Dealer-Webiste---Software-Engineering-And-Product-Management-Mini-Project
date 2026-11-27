const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const c = require('../controllers/adminController');
const meta = require('../controllers/metaController');
const { ROLES } = require('../config/constants');

router.use(protect, authorize('admin'));

router.get('/dashboard', c.dashboard);
router.get('/users', c.listUsers);
router.post('/users', validate([
  body('name').trim().notEmpty(), body('email').trim().isEmail().normalizeEmail(),
  body('phone').matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit mobile number'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'), body('role').isIn(ROLES),
]), c.createUser);
router.patch('/users/:id', validate([
  body('role').optional().isIn(ROLES), body('isActive').optional().isBoolean().toBoolean(),
  body('phone').optional().matches(/^[6-9]\d{9}$/), body('password').optional().isLength({ min: 8 }),
]), c.updateUser);
router.get('/audit-logs', c.auditLogs);
router.get('/catalogue', meta.adminCatalogue);
router.post('/manufacturers', validate([body('name').trim().notEmpty()]), c.manufacturers.create);
router.patch('/manufacturers/:id', c.manufacturers.update);
router.delete('/manufacturers/:id', c.manufacturers.remove);
router.post('/categories', validate([body('name').trim().notEmpty()]), c.categories.create);
router.patch('/categories/:id', c.categories.update);
router.delete('/categories/:id', c.categories.remove);
router.put('/site', c.updateSite);

module.exports = router;
