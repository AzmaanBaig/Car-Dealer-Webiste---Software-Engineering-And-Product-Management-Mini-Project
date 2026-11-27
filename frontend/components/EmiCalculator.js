'use client';
import { useState } from 'react';
import { computeEmi } from '@/lib/format';
import { inr } from '@/lib/format';

export default function EmiCalculator({ price, defaultRate = 9.5 }) {
  const [down, setDown] = useState(Math.round((price * 0.2) / 10000) * 10000);
  const [months, setMonths] = useState(60);
  const [rate, setRate] = useState(defaultRate);
  const d = Math.min(Math.max(0, +down || 0), price);
  const loan = price - d;
  const r = computeEmi(loan, +rate || 0, months);
  const Row = ({ k, v, big }) => <div className="flex justify-between border-b border-line py-2"><span className="text-neutral-500">{k}</span><b className={`font-normal ${big ? 'text-2xl text-accent' : ''}`}>{v}</b></div>;
  return (
    <div className="grid gap-10 md:grid-cols-2">
      <div>
        <label className="label" htmlFor="dp">Down payment: {inr(d)} ({Math.round((d / price) * 100)}%)</label>
        <input id="dp" type="range" min="0" max={Math.round(price * 0.9)} step="10000" value={d} onChange={(e) => setDown(+e.target.value)} className="w-full accent-accent" />
        <input aria-label="Down payment amount" type="number" min="0" max={price} className="input mt-2" value={down} onChange={(e) => setDown(e.target.value)} />
        <label className="label" htmlFor="tn">Loan tenure: {months} months ({(months / 12).toFixed(1)} years)</label>
        <input id="tn" type="range" min="12" max="84" step="6" value={months} onChange={(e) => setMonths(+e.target.value)} className="w-full accent-accent" />
        <label className="label" htmlFor="rt">Annual interest rate (%)</label>
        <input id="rt" type="range" min="6" max="18" step="0.1" value={rate} onChange={(e) => setRate(+e.target.value)} className="w-full accent-accent" />
        <input aria-label="Interest rate" type="number" min="0" max="40" step="0.1" className="input mt-2" value={rate} onChange={(e) => setRate(e.target.value)} />
      </div>
      <div className="bg-soft p-7" aria-live="polite">
        <Row k="Full car price" v={inr(price)} /><Row k="Down payment" v={inr(d)} /><Row k="Loan amount" v={inr(loan)} />
        <Row k="Estimated monthly EMI" v={inr(r.emi)} big /><Row k="Total interest payable" v={inr(r.interest)} /><Row k="Total loan repayment" v={inr(r.total)} />
        <p className="mt-4 text-xs text-neutral-500">Estimate only. Actual financing depends on lender approval, interest rates, fees and other conditions. Interest rate and tenure shown are editable assumptions, not an offer.</p>
      </div>
    </div>
  );
}
