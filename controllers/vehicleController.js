const fs = require('fs');
const path = require('path');
const db = require('../data/db');
const ApiError = require('../utils/ApiError');
const { has } = require('../utils/helpers');
const { estimateOnRoad } = require('../services/pricing');
const { PUBLIC_STATUSES } = require('../config/constants');
const { record } = require('../services/audit');

const isStaff = (u) => u && ['manager', 'admin'].includes(u.role);
const EDITABLE = ['manufacturer', 'model', 'variant', 'year', 'condition', 'bodyType', 'price', 'onRoadPrice', 'fuelType',
  'transmission', 'kmDriven', 'owners', 'seats', 'engine', 'colours', 'specifications', 'description', 'status', 'inspectionStatus'];
const NUMBERS = ['year', 'price', 'onRoadPrice', 'kmDriven', 'owners', 'seats'];
const SORTS = {
  newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  'year-desc': (a, b) => b.year - a.year || new Date(b.createdAt) - new Date(a.createdAt),
};

function assertPublishable(v) {
  if (PUBLIC_STATUSES.includes(v.status) && v.images.length === 0)
    throw new ApiError(400, 'Add at least one photograph before publishing this listing');
}
function applyBody(v, body) {
  EDITABLE.forEach((k) => {
    if (body[k] === undefined) return;
    v[k] = NUMBERS.includes(k) && body[k] !== '' && body[k] !== null ? Number(body[k]) : body[k];
  });
  if (v.condition === 'New' && !v.onRoadPrice) v.onRoadPrice = estimateOnRoad(v.price, v.condition);
  if (v.condition !== 'New') v.onRoadPrice = undefined;
}

exports.list = (req, res) => {
  const q = req.query;
  let list = db.vehicles;
  if (isStaff(req.user) && q.all === 'true') {
    if (q.status) list = list.filter((v) => v.status === q.status);
  } else {
    const only = q.availability && PUBLIC_STATUSES.includes(q.availability) ? [q.availability] : PUBLIC_STATUSES;
    list = list.filter((v) => only.includes(v.status));
  }
  ['condition', 'bodyType', 'fuelType', 'transmission'].forEach((k) => { if (q[k]) list = list.filter((v) => v[k] === q[k]); });
  if (q.minPrice) list = list.filter((v) => v.price >= Number(q.minPrice));
  if (q.maxPrice) list = list.filter((v) => v.price <= Number(q.maxPrice));
  if (q.minYear) list = list.filter((v) => v.year >= Number(q.minYear));
  if (q.maxYear) list = list.filter((v) => v.year <= Number(q.maxYear));
  if (q.manufacturer) {
    const m = db.manufacturers.find((x) => x.slug === q.manufacturer);
    list = list.filter((v) => m && v.manufacturer === m._id);
  }
  if (q.q) {
    // every word must match the model, variant, listing id or manufacturer name
    q.q.trim().split(/\s+/).slice(0, 6).forEach((w) => {
      list = list.filter((v) => has(v.model, w) || has(v.variant, w) || has(v.listingId, w) || has(db.maker(v).name, w));
    });
  }
  const page = Math.max(1, parseInt(q.page, 10) || 1);
  const limit = Math.min(48, Math.max(1, parseInt(q.limit, 10) || 12));
  const sorted = [...list].sort(SORTS[q.sort] || SORTS.newest);
  res.json({
    data: sorted.slice((page - 1) * limit, page * limit).map(db.vehicleOut),
    pagination: { page, limit, total: sorted.length, pages: Math.ceil(sorted.length / limit) },
  });
};

exports.getOne = (req, res) => {
  const { id } = req.params;
  const vehicle = db.vehicles.find((v) => v._id === id || v.listingId === id);
  if (!vehicle || (!PUBLIC_STATUSES.includes(vehicle.status) && !isStaff(req.user))) throw new ApiError(404, 'Vehicle not found');
  res.json({ vehicle: db.vehicleOut(vehicle) });
};

exports.create = (req, res) => {
  const vehicle = {
    _id: db.id(), listingId: 'AX-' + Math.floor(100000 + Math.random() * 900000), status: 'Unpublished',
    images: [], colours: [], specifications: {}, createdBy: req.user._id, createdAt: new Date(), updatedAt: new Date(),
  };
  applyBody(vehicle, req.body);
  vehicle.updatedBy = req.user._id;
  assertPublishable(vehicle);
  db.vehicles.push(vehicle);
  record(req, 'vehicle.create', 'Vehicle', vehicle._id, `Created ${vehicle.listingId}`);
  res.status(201).json({ vehicle: db.vehicleOut(vehicle) });
};

exports.update = (req, res) => {
  const vehicle = db.find('vehicles', req.params.id);
  if (!vehicle) throw new ApiError(404, 'Vehicle not found');
  const before = vehicle.status;
  const draft = { ...vehicle };
  // re-estimate on-road price when the price changed and no explicit on-road price was sent
  if (req.body.price !== undefined && req.body.onRoadPrice === undefined) draft.onRoadPrice = undefined;
  applyBody(draft, req.body);
  draft.updatedBy = req.user._id;
  draft.updatedAt = new Date();
  assertPublishable(draft);
  Object.assign(vehicle, draft);
  record(req, 'vehicle.update', 'Vehicle', vehicle._id, `${vehicle.listingId}: status ${before} -> ${vehicle.status}`);
  res.json({ vehicle: db.vehicleOut(vehicle) });
};

const deleteFile = (img) => img.filename && fs.unlink(path.join(__dirname, '..', 'uploads', 'vehicles', img.filename), () => {});

exports.remove = (req, res) => {
  const vehicle = db.find('vehicles', req.params.id);
  if (!vehicle) throw new ApiError(404, 'Vehicle not found');
  if (req.query.permanent === 'true') {
    if (req.user.role !== 'admin') throw new ApiError(403, 'Only administrators can permanently delete listings');
    db.testDrives = db.testDrives.filter((t) => t.vehicle !== vehicle._id);
    db.inquiries = db.inquiries.filter((i) => i.vehicle !== vehicle._id);
    vehicle.images.forEach(deleteFile);
    db.vehicles.splice(db.vehicles.indexOf(vehicle), 1);
    record(req, 'vehicle.delete', 'Vehicle', vehicle._id, `Permanently deleted ${vehicle.listingId}`);
    return res.json({ message: 'Listing permanently deleted' });
  }
  vehicle.status = 'Archived';
  vehicle.updatedBy = req.user._id;
  record(req, 'vehicle.archive', 'Vehicle', vehicle._id, `Archived ${vehicle.listingId}`);
  res.json({ message: 'Listing removed from the public site (archived)', vehicle: db.vehicleOut(vehicle) });
};

exports.addImages = (req, res) => {
  const vehicle = db.find('vehicles', req.params.id);
  if (!vehicle) {
    (req.files || []).forEach((f) => fs.unlink(f.path, () => {}));
    throw new ApiError(404, 'Vehicle not found');
  }
  if (!req.files?.length) throw new ApiError(400, 'No images received');
  const start = vehicle.images.length;
  const name = db.maker(vehicle).name || '';
  req.files.forEach((f, i) =>
    vehicle.images.push({ _id: db.id(), url: `/uploads/vehicles/${f.filename}`, filename: f.filename, alt: `${name} ${vehicle.model} photograph ${start + i + 1}`.trim(), order: start + i }));
  record(req, 'vehicle.images', 'Vehicle', vehicle._id, `Added ${req.files.length} image(s) to ${vehicle.listingId}`);
  res.status(201).json({ vehicle: db.vehicleOut(vehicle) });
};

exports.removeImage = (req, res) => {
  const vehicle = db.find('vehicles', req.params.id);
  if (!vehicle) throw new ApiError(404, 'Vehicle not found');
  const img = vehicle.images.find((i) => i._id === req.params.imageId);
  if (!img) throw new ApiError(404, 'Image not found');
  if (PUBLIC_STATUSES.includes(vehicle.status) && vehicle.images.length === 1)
    throw new ApiError(400, 'A published listing needs at least one photograph. Unpublish it first.');
  deleteFile(img);
  vehicle.images = vehicle.images.filter((i) => i !== img);
  res.json({ vehicle: db.vehicleOut(vehicle) });
};
