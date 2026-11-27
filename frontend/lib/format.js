export const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Math.round(n || 0));

export const km = (n) => `${Number(n || 0).toLocaleString('en-IN')} km`;
export const date = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const vehicleName = (v) => `${v?.manufacturer?.name || ''} ${v?.model || ''}`.trim();

// Standard reducing-balance EMI: EMI = P·r·(1+r)^n / ((1+r)^n − 1), r = annual rate / 12 / 100
export function computeEmi(principal, annualRate, months) {
  const P = Math.max(0, principal);
  const n = Math.max(1, months);
  if (P === 0) return { emi: 0, total: 0, interest: 0 };
  const r = annualRate / 12 / 100;
  const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  return { emi, total: emi * n, interest: emi * n - P };
}
