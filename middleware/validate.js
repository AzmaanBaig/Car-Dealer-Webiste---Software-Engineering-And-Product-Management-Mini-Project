const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

// usage: router.post('/', validate([body('x').notEmpty()]), handler)
module.exports = (rules) => [
  ...rules,
  (req, _res, next) => {
    const result = validationResult(req);
    if (result.isEmpty()) return next();
    next(new ApiError(400, 'Validation failed', result.array().map((e) => ({ field: e.path, message: e.msg }))));
  },
];
