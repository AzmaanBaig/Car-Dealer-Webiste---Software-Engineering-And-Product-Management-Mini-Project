const db = require('../data/db');
const ApiError = require('../utils/ApiError');
const { refCode } = require('../utils/helpers');
const { record } = require('../services/audit');

const out = (i) => ({ ...i, vehicle: db.vehicleBrief(i.vehicle), assignedTo: i.assignedTo ? { name: db.find('users', i.assignedTo)?.name } : undefined });
const newest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

exports.create = (req, res) => {
  const { vehicle: vehicleId, name, email, phone, type, message, offerAmount } = req.body;
  const vehicle = db.find('vehicles', vehicleId);
  if (!vehicle || ['Unpublished', 'Archived'].includes(vehicle.status)) throw new ApiError(404, 'Vehicle not found');
  const isOffer = type === 'Price Offer' || offerAmount;
  if (isOffer && vehicle.status === 'Sold') throw new ApiError(409, 'This vehicle has been sold and is no longer open for offers');
  if (type === 'Price Offer' && !offerAmount) throw new ApiError(400, 'Enter the amount you wish to offer');
  const inquiry = {
    _id: db.id(), reference: refCode('EN'), customer: req.user._id, vehicle: vehicle._id, name, email, phone, type, message,
    offerAmount: offerAmount ? Number(offerAmount) : undefined, status: 'New', createdAt: new Date(),
  };
  db.inquiries.push(inquiry);
  res.status(201).json({ inquiry, message: 'Your enquiry has been received. We will respond shortly.' });
};

exports.myInquiries = (req, res) => res.json({ data: db.inquiries.filter((i) => i.customer === req.user._id).sort(newest).map(out) });

exports.list = (req, res) =>
  res.json({ data: db.inquiries.filter((i) => !req.query.status || i.status === req.query.status).sort(newest).slice(0, 200).map(out) });

exports.updateStatus = (req, res) => {
  const { status, staffNotes, assignedTo } = req.body;
  const inquiry = db.find('inquiries', req.params.id);
  if (!inquiry) throw new ApiError(404, 'Enquiry not found');
  if (status) inquiry.status = status;
  if (staffNotes !== undefined) inquiry.staffNotes = staffNotes;
  inquiry.assignedTo = assignedTo || inquiry.assignedTo || req.user._id;
  record(req, 'inquiry.status', 'Inquiry', inquiry._id, `${inquiry.reference} -> ${inquiry.status}`);
  res.json({ inquiry });
};
