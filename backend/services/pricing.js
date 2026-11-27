// Rough on-road estimate for NEW cars in India (RTO + insurance + TCS etc.).
// This is an ESTIMATE only and varies by state, variant and fuel type.
exports.estimateOnRoad = (price, condition) => {
  if (condition !== 'New') return undefined;
  const factor = price <= 1e6 ? 1.14 : price <= 2.5e6 ? 1.17 : price <= 5e6 ? 1.2 : price <= 1e7 ? 1.25 : 1.3;
  return Math.round((price * factor) / 1000) * 1000;
};
