const path = require('path');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
// Simple HTML website (frontend/index.html) served by this same server: just open http://localhost:5000
app.use(express.static(path.join(__dirname, '..', 'frontend', 'public')));
app.get('/', (_req, res) => res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/meta', require('./routes/meta.routes'));
app.use('/api/vehicles', require('./routes/vehicle.routes'));
app.use('/api/test-drives', require('./routes/testDrive.routes'));
app.use('/api/inquiries', require('./routes/inquiry.routes'));
app.use('/api/admin', require('./routes/admin.routes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
