'use client';

export const Notice = ({ type = 'info', children }) =>
  children ? <div role={type === 'error' ? 'alert' : 'status'} className={`my-3 border-l-2 bg-soft px-4 py-3 text-sm ${type === 'error' ? 'border-accent' : type === 'ok' ? 'border-green-700' : 'border-neutral-700'}`}>{children}</div> : null;

export const Tabs = ({ tabs, value, onChange }) => (
  <div className="mb-8 flex flex-wrap gap-x-6 gap-y-2 border-b border-line">
    {tabs.map(([k, label]) => (
      <button key={k} onClick={() => onChange(k)} className={`-mb-px border-b-2 pb-3 text-sm ${value === k ? 'border-accent text-bone' : 'border-transparent text-neutral-500 hover:text-bone'}`}>{label}</button>
    ))}
  </div>
);

export const Select = ({ value, options, onChange, className = '' }) => (
  <select value={value} onChange={(e) => onChange(e.target.value)} className={`input ${className}`}>
    {options.map((o) => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o}>{o}</option>))}
  </select>
);

export const PageTitle = ({ children, sub }) => (
  <div className="mb-10"><h1 className="text-5xl md:text-6xl">{children}</h1><div className="mt-5 h-px w-14 bg-accent/70" />{sub && <p className="mt-4 text-neutral-500">{sub}</p>}</div>
);
