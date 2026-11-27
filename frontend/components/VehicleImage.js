'use client';
import { useEffect, useState } from 'react';
import { assetUrl } from '@/lib/api';

// Side-profile silhouettes (viewBox 400 x 170). Used when no photograph file exists yet.
const BODIES = {
  hatch: 'M22 122 L26 104 Q30 96 46 94 L112 88 Q132 58 176 52 L238 52 Q268 54 290 80 L350 88 Q372 92 376 108 L378 122 Z',
  sedan: 'M20 122 L24 106 Q27 98 42 96 L112 88 Q138 60 180 54 L236 54 Q270 56 298 86 L362 94 Q380 98 382 110 L384 122 Z',
  suv: 'M22 122 L24 98 Q27 88 44 86 L98 80 Q114 50 150 46 L270 46 Q300 48 318 76 L360 84 Q378 88 380 104 L382 122 Z',
  sports: 'M16 122 L22 110 Q30 102 56 100 L132 94 Q168 66 214 62 Q256 62 292 88 L364 98 Q384 102 386 114 L386 122 Z',
};
const kind = (b = '') => (/sport/i.test(b) ? 'sports' : /suv/i.test(b) ? 'suv' : /hatch/i.test(b) ? 'hatch' : 'sedan');
const hue = (s = '') => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
const caption = (alt) => alt.replace(/\s*(photograph|collection)\s*\d*$/i, '').trim();

function Illustration({ alt, body, className }) {
  const k = kind(body);
  const h = hue(caption(alt) || body);
  const id = `g${h}${k}`;
  return (
    <div role="img" aria-label={alt} className={`relative overflow-hidden bg-[#0d0c0a] ${className}`}>
      <svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id={`${id}b`} cx="50%" cy="38%" r="75%">
            <stop offset="0" stopColor={`hsl(${h} 28% 24%)`} />
            <stop offset="1" stopColor="#0b0a09" />
          </radialGradient>
          <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2b2823" />
            <stop offset="0.55" stopColor="#141310" />
            <stop offset="1" stopColor="#0a0908" />
          </linearGradient>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#b89b5e" stopOpacity="0" />
            <stop offset="0.5" stopColor="#d9c28b" stopOpacity=".9" />
            <stop offset="1" stopColor="#b89b5e" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="400" height="170" fill={`url(#${id}b)`} />
        <ellipse cx="200" cy="130" rx="150" ry="9" fill="#000" opacity=".55" />
        <path d={BODIES[k]} fill={`url(#${id}c)`} stroke="#3a352c" strokeWidth="1" />
        <path d={BODIES[k]} fill="none" stroke={`url(#${id}s)`} strokeWidth="1.2" transform="translate(0 -1)" />
        {[100, 304].map((x) => (
          <g key={x}>
            <circle cx={x} cy="122" r="23" fill="#050505" stroke="#2a2620" />
            <circle cx={x} cy="122" r="12" fill="#17150f" stroke="#b89b5e" strokeOpacity=".55" />
            <circle cx={x} cy="122" r="3" fill="#b89b5e" opacity=".7" />
          </g>
        ))}
      </svg>
      <span className="absolute bottom-3 left-4 text-[9px] uppercase tracking-[.28em] text-[#8f8777]">{caption(alt)}</span>
    </div>
  );
}

// Shows the vehicle photograph. If the file is missing, a moody illustration is shown instead of a broken icon.
export default function VehicleImage({ src, alt = '', className = '', eager = false, body }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (!src || failed) return <Illustration alt={alt} body={body} className={className} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={assetUrl(src)} alt={alt} loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(true)} className={`object-cover ${className}`} />;
}
