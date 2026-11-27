// Fictional demo data: dealership, manufacturers, vehicles and three demo accounts.
const { slugify } = require('../utils/helpers');
const { estimateOnRoad } = require('../services/pricing');

const MANUFACTURERS = [
  ['Maruti Suzuki', 'India', false], ['Hyundai', 'South Korea', false], ['Honda', 'Japan', false], ['Toyota', 'Japan', false],
  ['Mahindra', 'India', false], ['Kia', 'South Korea', false], ['Tata Motors', 'India', false], ['Volkswagen', 'Germany', false],
  ['Skoda', 'Czech Republic', false], ['BMW', 'Germany', true], ['Mercedes-Benz', 'Germany', true], ['Audi', 'Germany', true],
  ['Porsche', 'Germany', true], ['Jaguar', 'United Kingdom', true], ['Land Rover', 'United Kingdom', true], ['Volvo', 'Sweden', true],
  ['Lexus', 'Japan', true],
];
const CATEGORIES = ['Hatchback', 'Sedan', 'SUV', 'Luxury Sedan', 'Luxury SUV', 'Sports Car'];
const USERS = [
  ['Demo Administrator', 'admin@aurex.demo', '9800000001', 'Admin@1234', 'admin'],
  ['Demo Sales Manager', 'manager@aurex.demo', '9800000002', 'Manager@1234', 'manager'],
  ['Demo Customer', 'customer@aurex.demo', '9800000003', 'Customer@1234', 'customer'],
];
const COLOURS = ['Glacier White', 'Midnight Black', 'Titan Grey', 'Crimson Red', 'Navy Blue'];
// make, model, variant, year, body, condition, fuel, transmission, price, km, owners, seats, engine, status
const V = [
  ['Maruti Suzuki', 'Swift', 'ZXi+ AMT', 2026, 'Hatchback', 'New', 'Petrol', 'Automatic', 899000, 0, 0, 5, '1.2L Z-Series 3-cyl, 82 PS'],
  ['Hyundai', 'i20', 'Asta (O) iVT', 2026, 'Hatchback', 'New', 'Petrol', 'Automatic', 1190000, 0, 0, 5, '1.2L Kappa petrol, 83 PS'],
  ['Tata Motors', 'Nexon', 'Fearless+ Turbo', 2026, 'SUV', 'New', 'Petrol', 'Automatic', 1390000, 0, 0, 5, '1.2L Revotron turbo, 120 PS'],
  ['Honda', 'City', 'ZX CVT', 2026, 'Sedan', 'New', 'Petrol', 'Automatic', 1595000, 0, 0, 5, '1.5L i-VTEC, 121 PS'],
  ['Skoda', 'Slavia', 'Style 1.5 TSI DSG', 2026, 'Sedan', 'New', 'Petrol', 'Automatic', 1880000, 0, 0, 5, '1.5L TSI Evo, 150 PS'],
  ['Hyundai', 'Creta', 'SX (O) Diesel AT', 2026, 'SUV', 'New', 'Diesel', 'Automatic', 2000000, 0, 0, 5, '1.5L CRDi, 116 PS'],
  ['Kia', 'Seltos', 'GTX+ Diesel AT', 2026, 'SUV', 'New', 'Diesel', 'Automatic', 1950000, 0, 0, 5, '1.5L CRDi, 116 PS'],
  ['Mahindra', 'XUV700', 'AX7 L Diesel AT', 2026, 'SUV', 'New', 'Diesel', 'Automatic', 2500000, 0, 0, 7, '2.2L mHawk, 185 PS'],
  ['Toyota', 'Fortuner', '4x2 Legender AT', 2026, 'SUV', 'New', 'Diesel', 'Automatic', 4500000, 0, 0, 7, '2.8L diesel, 204 PS'],
  ['BMW', '3 Series Gran Limousine', '330Li M Sport', 2026, 'Luxury Sedan', 'New', 'Petrol', 'Automatic', 6000000, 0, 0, 5, '2.0L TwinPower Turbo, 258 PS'],
  ['Lexus', 'ES', '300h Exquisite', 2026, 'Luxury Sedan', 'New', 'Hybrid', 'Automatic', 6500000, 0, 0, 5, '2.5L hybrid, 218 PS combined'],
  ['Audi', 'Q5', 'Technology', 2026, 'Luxury SUV', 'New', 'Petrol', 'Automatic', 7000000, 0, 0, 5, '2.0L TFSI, 265 PS'],
  ['Volvo', 'XC60', 'B5 Ultimate', 2026, 'Luxury SUV', 'New', 'Hybrid', 'Automatic', 7200000, 0, 0, 5, '2.0L mild-hybrid, 250 PS'],
  ['Mercedes-Benz', 'GLC', '300 4MATIC', 2026, 'Luxury SUV', 'New', 'Petrol', 'Automatic', 7600000, 0, 0, 5, '2.0L turbo petrol, 258 PS'],
  ['Porsche', '911', 'Carrera', 2026, 'Sports Car', 'New', 'Petrol', 'Automatic', 21100000, 0, 0, 4, '3.0L twin-turbo flat-six, 394 PS'],
  ['Maruti Suzuki', 'Baleno', 'Zeta', 2022, 'Hatchback', 'Pre-Owned', 'Petrol', 'Manual', 670000, 41000, 1, 5, '1.2L K-Series, 90 PS', 'Sold'],
  ['Tata Motors', 'Nexon', 'Fearless', 2022, 'SUV', 'Pre-Owned', 'Petrol', 'Manual', 910000, 52000, 1, 5, '1.2L Revotron turbo, 120 PS'],
  ['Hyundai', 'Verna', 'SX 1.5', 2022, 'Sedan', 'Pre-Owned', 'Petrol', 'Manual', 1020000, 36000, 1, 5, '1.5L MPi, 115 PS'],
  ['Volkswagen', 'Virtus', 'GT Line 1.5 TSI', 2023, 'Sedan', 'Pre-Owned', 'Petrol', 'Automatic', 1150000, 24000, 1, 5, '1.5L TSI Evo, 150 PS'],
  ['Mahindra', 'Thar', 'LX 4x4 Diesel', 2022, 'SUV', 'Pre-Owned', 'Diesel', 'Manual', 1650000, 28000, 1, 4, '2.2L mHawk, 130 PS'],
  ['BMW', 'X1', 'sDrive20d xLine', 2019, 'Luxury SUV', 'Pre-Owned', 'Diesel', 'Automatic', 2550000, 62000, 2, 5, '2.0L diesel, 190 PS'],
  ['Mercedes-Benz', 'C-Class', 'C 220d', 2020, 'Luxury Sedan', 'Pre-Owned', 'Diesel', 'Automatic', 3150000, 54000, 2, 5, '2.0L diesel, 194 PS'],
  ['Audi', 'A4', 'Premium Plus', 2021, 'Luxury Sedan', 'Pre-Owned', 'Petrol', 'Automatic', 3350000, 38000, 1, 5, '2.0L TFSI, 190 PS'],
  ['Toyota', 'Fortuner', '4x2 Legender AT', 2021, 'SUV', 'Pre-Owned', 'Diesel', 'Automatic', 3400000, 61000, 1, 7, '2.8L diesel, 204 PS', 'Reserved'],
  ['Land Rover', 'Defender', '110 SE', 2022, 'Luxury SUV', 'Pre-Owned', 'Diesel', 'Automatic', 9800000, 31000, 2, 5, '3.0L diesel mild-hybrid, 300 PS'],
];

module.exports = (db) => {
  const now = Date.now();
  MANUFACTURERS.forEach(([name, country, isPremium]) =>
    db.manufacturers.push({ _id: db.id(), name, slug: slugify(name), country, isPremium, isActive: true }));
  CATEGORIES.forEach((name, i) => db.categories.push({ _id: db.id(), name, slug: slugify(name), isActive: true, createdAt: new Date(now + i) }));
  USERS.forEach(([name, email, phone, password, role]) =>
    db.users.push({ _id: db.id(), name, email, phone, password, role, isActive: true, createdAt: new Date(now) }));
  db.site = {
    dealershipName: 'Aurex Motors',
    tagline: 'Drive something unforgettable.',
    address: 'Demo address: Bandra Kurla Complex, Mumbai 400051',
    phone: '+91 22 0000 0000',
    email: 'hello@aurex.example',
    hours: 'Mon–Sat, 10:00–19:00',
    about: 'Aurex Motors is a demonstration dealership created for a Software Engineering project. All vehicles, prices and contact details are fictional demo data.',
  };

  const manager = db.users.find((u) => u.role === 'manager');
  V.forEach(([make, model, variant, year, bodyType, condition, fuelType, transmission, price, kmDriven, owners, seats, engine, status], i) => {
    const slug = slugify(`${make}-${model}-${variant}-${year}-${condition}`);
    db.vehicles.push({
      _id: db.id(), listingId: 'AX-' + (100100 + i * 37),
      manufacturer: db.manufacturers.find((m) => m.name === make)._id,
      model, variant, year, bodyType, condition, fuelType, transmission, price, kmDriven, owners, seats, engine,
      onRoadPrice: estimateOnRoad(price, condition),
      colours: [COLOURS[i % 5], COLOURS[(i + 2) % 5], COLOURS[(i + 3) % 5]],
      specifications: { Engine: engine, Seating: `${seats} seats` },
      description: `${year} ${make} ${model} ${variant}. Demo listing created for project demonstration; verify all details with the dealership.`,
      inspectionStatus: '',
      // Optional real photos: drop 1.jpg, 2.jpg, 3.jpg into frontend/public/vehicles/<slug>/. Until then the site shows tasteful illustrations.
      images: [1, 2, 3].map((n) => ({ _id: db.id(), url: `/vehicles/${slug}/${n}.jpg`, alt: `${make} ${model} photograph ${n}`, order: n - 1 })),
      status: status || 'Available', createdBy: manager._id, updatedBy: manager._id,
      createdAt: new Date(now - (V.length - i) * 60000), updatedAt: new Date(now),
    });
  });

  const customer = db.users.find((u) => u.role === 'customer');
  const target = db.vehicles.find((v) => v.status === 'Available' && v.condition === 'New');
  const d = new Date(); d.setUTCDate(d.getUTCDate() + 3); if (d.getUTCDay() === 0) d.setUTCDate(d.getUTCDate() + 1); d.setUTCHours(0, 0, 0, 0);
  const who = { customer: customer._id, vehicle: target._id, name: customer.name, email: customer.email, phone: customer.phone };
  db.testDrives.push({ _id: db.id(), reference: 'TD-DEMO01', ...who, preferredDate: d, preferredTime: '11:30', status: 'Pending', createdAt: new Date() });
  db.inquiries.push({ _id: db.id(), reference: 'EN-DEMO01', ...who, type: 'General Enquiry', message: 'Is this variant available in Glacier White?', status: 'New', createdAt: new Date() });
};
