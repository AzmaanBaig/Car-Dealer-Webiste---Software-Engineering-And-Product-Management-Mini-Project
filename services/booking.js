const rules = require('../config/bookingRules');
const ApiError = require('../utils/ApiError');

const todayIST = () => {
  const d = new Date(Date.now() + 5.5 * 3600e3);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
};

// Validates a requested slot against the configured booking rules. Returns a Date (UTC midnight).
exports.validateSlot = (dateStr, time) => {
  const d = new Date(`${dateStr}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) throw new ApiError(400, 'Invalid date');
  const diff = Math.round((d.getTime() - todayIST()) / 864e5);
  if (diff < rules.minDaysAhead) throw new ApiError(400, 'Test drives must be requested at least one day in advance');
  if (diff > rules.maxDaysAhead) throw new ApiError(400, `Test drives can be requested up to ${rules.maxDaysAhead} days ahead`);
  if (rules.closedDays.includes(d.getUTCDay())) throw new ApiError(400, 'The showroom is closed on the selected day');
  if (!rules.slots.includes(time)) throw new ApiError(400, 'Selected time is not an available slot');
  return d;
};
