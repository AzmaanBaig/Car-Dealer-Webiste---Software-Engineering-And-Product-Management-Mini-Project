const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const { protect, optionalAuth, authorize } = require('../middleware/auth');
const c = require('../controllers/vehicleController');
const K = require('../config/constants');

const staff = [protect, authorize('manager', 'admin')];
const rules = (opt) => {
  const f = (chain) => (opt ? chain.optional() : chain);
  return [
    f(body('manufacturer').notEmpty().withMessage('Select a manufacturer')),
    f(body('model').trim().notEmpty().withMessage('Model is required')),
    f(body('year').isInt({ min: 1990, max: new Date().getFullYear() + 1 }).withMessage('Enter a valid year')),
    f(body('condition').isIn(K.CONDITIONS)),
    f(body('bodyType').trim().notEmpty().withMessage('Select a body type')),
    f(body('price').isFloat({ min: 1 }).withMessage('Price must be greater than zero')),
    f(body('fuelType').isIn(K.FUELS)),
    f(body('transmission').isIn(K.TRANSMISSIONS)),
    body('kmDriven').optional().isFloat({ min: 0 }), body('owners').optional().isInt({ min: 0 }),
    body('status').optional().isIn(K.VEHICLE_STATUSES),
  ];
};

router.get('/', optionalAuth, c.list);
router.get('/:id', optionalAuth, c.getOne);
router.post('/', staff, validate(rules(false)), c.create);
router.put('/:id', staff, validate(rules(true)), c.update);
router.patch('/:id', staff, validate(rules(true)), c.update);
router.delete('/:id', staff, c.remove);
router.post('/:id/images', staff, upload.array('images', 10), c.addImages);
router.delete('/:id/images/:imageId', staff, c.removeImage);

module.exports = router;
