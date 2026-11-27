const router = require('express').Router();
router.get('/', require('../controllers/metaController').get);
module.exports = router;
