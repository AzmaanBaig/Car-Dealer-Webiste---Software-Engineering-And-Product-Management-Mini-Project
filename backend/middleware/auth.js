const crypto = require('crypto');
const db = require('../data/db');
const ApiError = require('../utils/ApiError');

// Simple sessions: a random token in a cookie, remembered in a Map. (Restarting the server signs everyone out.)
const sessions = new Map();
exports.startSession = (res, user) => {
  const token = crypto.randomBytes(24).toString('hex');
  sessions.set(token, user._id);
  res.cookie('sid', token, { httpOnly: true, sameSite: 'lax', maxAge: 7 * 24 * 3600 * 1000 });
};
exports.endSession = (req, res) => {
  sessions.delete(req.cookies?.sid);
  res.clearCookie('sid');
};

const resolveUser = (req) => {
  const user = db.find('users', sessions.get(req.cookies?.sid));
  return user && user.isActive ? user : null;
};

// Role is always read from the database record, never from the browser.
exports.protect = (req, _res, next) => {
  req.user = resolveUser(req);
  req.user ? next() : next(new ApiError(401, 'Authentication required'));
};
exports.optionalAuth = (req, _res, next) => { req.user = resolveUser(req); next(); };
exports.authorize = (...roles) => (req, _res, next) =>
  roles.includes(req.user?.role) ? next() : next(new ApiError(403, 'You do not have permission to perform this action'));
