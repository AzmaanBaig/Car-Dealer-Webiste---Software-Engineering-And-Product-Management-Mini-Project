const db = require('../data/db');

exports.record = (req, action, entity, entityId, summary) =>
  db.auditLogs.unshift({ _id: db.id(), user: req.user ? { name: req.user.name, email: req.user.email } : null, action, entity, entityId: String(entityId || ''), summary, createdAt: new Date() });
