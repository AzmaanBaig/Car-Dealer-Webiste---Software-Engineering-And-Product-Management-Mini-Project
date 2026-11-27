const db = require('../data/db');
const ApiError = require('../utils/ApiError');
const { slugify, has } = require('../utils/helpers');
const { record } = require('../services/audit');

const count = (list, field) => list.reduce((o, x) => ({ ...o, [x[field]]: (o[x[field]] || 0) + 1 }), {});

exports.dashboard = (_req, res) =>
  res.json({
    users: count(db.users, 'role'), vehiclesByStatus: count(db.vehicles, 'status'), vehiclesByCondition: count(db.vehicles, 'condition'),
    testDrives: count(db.testDrives, 'status'), inquiries: count(db.inquiries, 'status'),
  });

exports.listUsers = (req, res) => {
  let list = db.users.filter((u) => !req.query.role || u.role === req.query.role);
  if (req.query.q) list = list.filter((u) => has(u.name, req.query.q) || has(u.email, req.query.q));
  res.json({ data: list.map(db.userOut).reverse().slice(0, 200) });
};

exports.createUser = (req, res) => {
  const { name, email, phone, password, role } = req.body;
  if (db.users.some((u) => u.email === email)) throw new ApiError(409, 'An account with this email already exists');
  const user = { _id: db.id(), name, email, phone, password, role, isActive: true, createdAt: new Date() };
  db.users.push(user);
  record(req, 'user.create', 'User', user._id, `Created ${role} ${email}`);
  res.status(201).json({ user: db.userOut(user) });
};

exports.updateUser = (req, res) => {
  const user = db.find('users', req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (user._id === req.user._id && ((req.body.role && req.body.role !== user.role) || req.body.isActive === false))
    throw new ApiError(400, 'You cannot change your own role or deactivate your own account');
  ['name', 'phone', 'role', 'isActive'].forEach((k) => req.body[k] !== undefined && (user[k] = req.body[k]));
  if (req.body.password) user.password = req.body.password;
  record(req, 'user.update', 'User', user._id, `Updated ${user.email} (role=${user.role}, active=${user.isActive})`);
  res.json({ user: db.userOut(user) });
};

exports.auditLogs = (_req, res) => res.json({ data: db.auditLogs.slice(0, 100) });

// ---- manufacturers & categories ----
const catalogue = (list, label, inUse) => ({
  create: (req, res) => {
    const doc = { _id: db.id(), ...req.body, slug: slugify(req.body.name), isActive: true, createdAt: new Date() };
    db[list].push(doc);
    record(req, `${label}.create`, label, doc._id, `Created ${doc.name}`);
    res.status(201).json({ data: doc });
  },
  update: (req, res) => {
    const doc = db.find(list, req.params.id);
    if (!doc) throw new ApiError(404, `${label} not found`);
    ['name', 'country', 'isPremium', 'description', 'isActive'].forEach((k) => req.body[k] !== undefined && (doc[k] = req.body[k]));
    if (req.body.name) doc.slug = slugify(req.body.name);
    record(req, `${label}.update`, label, doc._id, `Updated ${doc.name}`);
    res.json({ data: doc });
  },
  remove: (req, res) => {
    const doc = db.find(list, req.params.id);
    if (!doc) throw new ApiError(404, `${label} not found`);
    if (inUse(doc)) throw new ApiError(409, `${doc.name} is used by existing vehicles. Deactivate it instead.`);
    db[list].splice(db[list].indexOf(doc), 1);
    record(req, `${label}.delete`, label, doc._id, `Deleted ${doc.name}`);
    res.json({ message: 'Deleted' });
  },
});
exports.manufacturers = catalogue('manufacturers', 'Manufacturer', (d) => db.vehicles.some((v) => v.manufacturer === d._id));
exports.categories = catalogue('categories', 'Category', (d) => db.vehicles.some((v) => v.bodyType === d.name));

exports.updateSite = (req, res) => {
  ['dealershipName', 'tagline', 'address', 'phone', 'email', 'hours', 'about'].forEach((k) => req.body[k] !== undefined && (db.site[k] = req.body[k]));
  record(req, 'site.update', 'SiteSetting', 'main', 'Updated website content');
  res.json({ site: db.site });
};
