const db = require('../data/db');
const ApiError = require('../utils/ApiError');
const { refCode } = require('../utils/helpers');
const { validateSlot } = require('../services/booking');
const { record } = require('../services/audit');

const BLOCKING = ['Pending', 'Approved', 'Rescheduled'];
const out = (t) => ({ ...t, vehicle: db.vehicleBrief(t.vehicle) });
const newest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

exports.create = (req, res) => {
  const { vehicle: vehicleId, name, email, phone, preferredDate, preferredTime, message } = req.body;
  const vehicle = db.find('vehicles', vehicleId);
  if (!vehicle || ['Unpublished', 'Archived'].includes(vehicle.status)) throw new ApiError(404, 'Vehicle not found');
  if (vehicle.status !== 'Available') throw new ApiError(409, `This vehicle is ${vehicle.status.toLowerCase()} and not open for test drives`);
  const date = validateSlot(preferredDate, preferredTime);
  const clash = db.testDrives.some((t) => t.vehicle === vehicle._id && +new Date(t.preferredDate) === +date && t.preferredTime === preferredTime && BLOCKING.includes(t.status));
  if (clash) throw new ApiError(409, 'That slot has already been requested for this vehicle. Please choose another time.');
  const testDrive = {
    _id: db.id(), reference: refCode('TD'), customer: req.user._id, vehicle: vehicle._id, name, email, phone,
    preferredDate: date, preferredTime, message, status: 'Pending', createdAt: new Date(),
  };
  db.testDrives.push(testDrive);
  res.status(201).json({ testDrive, message: 'Request received. It is Pending and not confirmed until the dealership approves it.' });
};

exports.myBookings = (req, res) => res.json({ data: db.testDrives.filter((t) => t.customer === req.user._id).sort(newest).map(out) });

exports.cancel = (req, res) => {
  const td = db.testDrives.find((t) => t._id === req.params.id && t.customer === req.user._id);
  if (!td) throw new ApiError(404, 'Booking not found');
  if (!BLOCKING.includes(td.status)) throw new ApiError(409, `A ${td.status.toLowerCase()} booking cannot be cancelled`);
  td.status = 'Cancelled';
  res.json({ testDrive: td });
};

exports.list = (req, res) =>
  res.json({ data: db.testDrives.filter((t) => !req.query.status || t.status === req.query.status).sort(newest).slice(0, 200).map(out) });

exports.updateStatus = (req, res) => {
  const { status, staffNotes, preferredDate, preferredTime } = req.body;
  const td = db.find('testDrives', req.params.id);
  if (!td) throw new ApiError(404, 'Request not found');
  if (td.status === 'Cancelled') throw new ApiError(409, 'This booking was cancelled by the customer');
  if (['Approved', 'Rescheduled'].includes(status) && db.find('vehicles', td.vehicle)?.status !== 'Available')
    throw new ApiError(409, 'This vehicle is no longer available for test drives');
  if (status === 'Rescheduled') {
    if (!preferredDate || !preferredTime) throw new ApiError(400, 'Provide a new date and time to reschedule');
    td.preferredDate = validateSlot(preferredDate, preferredTime);
    td.preferredTime = preferredTime;
  }
  td.status = status;
  if (staffNotes !== undefined) td.staffNotes = staffNotes;
  td.handledBy = req.user._id;
  record(req, 'testdrive.status', 'TestDrive', td._id, `${td.reference} -> ${status}`);
  res.json({ testDrive: td });
};
