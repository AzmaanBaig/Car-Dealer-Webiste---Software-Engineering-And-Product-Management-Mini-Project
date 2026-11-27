const db = require('../data/db');
const bookingRules = require('../config/bookingRules');
const C = require('../config/constants');

const byName = (a, b) => a.name.localeCompare(b.name);

exports.get = (_req, res) => {
  res.json({
    manufacturers: db.manufacturers.filter((m) => m.isActive).sort(byName),
    categories: db.categories.filter((c) => c.isActive),
    site: db.site,
    bookingRules,
    options: { fuels: C.FUELS, transmissions: C.TRANSMISSIONS, conditions: C.CONDITIONS, inquiryTypes: C.INQUIRY_TYPES },
  });
};

exports.adminCatalogue = (_req, res) => res.json({ manufacturers: [...db.manufacturers].sort(byName), categories: db.categories });
