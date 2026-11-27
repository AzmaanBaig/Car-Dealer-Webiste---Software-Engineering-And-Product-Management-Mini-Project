exports.refCode = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
exports.slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
exports.has = (text, q) => String(text || '').toLowerCase().includes(String(q).toLowerCase());
