const db = require('../data/db');
const ApiError = require('../utils/ApiError');
const { startSession, endSession } = require('../middleware/auth');
const { record } = require('../services/audit');

exports.register = (req, res) => {
  const { name, email, phone, password } = req.body;
  if (db.users.some((u) => u.email === email)) throw new ApiError(409, 'An account with this email already exists');
  // Public registration always creates a customer.
  const user = { _id: db.id(), name, email, phone, password, role: 'customer', isActive: true, createdAt: new Date() };
  db.users.push(user);
  startSession(res, user);
  res.status(201).json({ user: db.userOut(user) });
};

exports.login = (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find((u) => u.email === email);
  if (!user || user.password !== password) throw new ApiError(401, 'Invalid email or password');
  if (!user.isActive) throw new ApiError(403, 'This account has been deactivated. Please contact the dealership.');
  req.user = user;
  record(req, 'auth.login', 'User', user._id, `${user.email} signed in`);
  startSession(res, user);
  res.json({ user: db.userOut(user) });
};

exports.logout = (req, res) => { endSession(req, res); res.json({ message: 'Signed out' }); };

exports.me = (req, res) => res.json({ user: db.userOut(req.user) });

exports.updateMe = (req, res) => {
  const user = req.user;
  const { name, phone, currentPassword, newPassword } = req.body;
  if (name) user.name = name;
  if (phone) user.phone = phone;
  if (newPassword) {
    if (currentPassword !== user.password) throw new ApiError(400, 'Current password is incorrect');
    user.password = newPassword;
  }
  res.json({ user: db.userOut(user) });
};
