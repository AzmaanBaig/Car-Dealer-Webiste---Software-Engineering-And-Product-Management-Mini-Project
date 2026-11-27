// The "database": plain JavaScript arrays held in memory and filled with fictional demo data on start-up.
// No MongoDB, no files. Restart the server to reset everything back to the demo data.
const crypto = require('crypto');

const db = { users: [], manufacturers: [], categories: [], vehicles: [], testDrives: [], inquiries: [], auditLogs: [], site: {} };

db.id = () => crypto.randomBytes(6).toString('hex');
db.find = (list, id) => db[list].find((x) => x._id === id);
db.maker = (v) => {
  const m = db.manufacturers.find((x) => x._id === v.manufacturer) || {};
  return { _id: m._id, name: m.name, slug: m.slug, country: m.country };
};
// A vehicle as the website expects it: manufacturer details filled in.
db.vehicleOut = (v) => ({ ...v, manufacturer: db.maker(v) });
db.vehicleBrief = (id) => {
  const v = db.find('vehicles', id);
  return v ? { _id: v._id, listingId: v.listingId, model: v.model, variant: v.variant, year: v.year, status: v.status, images: v.images, manufacturer: { name: db.maker(v).name } } : null;
};
db.userOut = (u) => (u ? { _id: u._id, name: u.name, email: u.email, phone: u.phone, role: u.role, isActive: u.isActive, createdAt: u.createdAt } : null);

module.exports = db;
require('./seed')(db);
