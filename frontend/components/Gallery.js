'use client';
import { useState } from 'react';
import VehicleImage from './VehicleImage';

export default function Gallery({ images = [], title, body }) {
  const list = [...images].sort((a, b) => a.order - b.order);
  const [i, setI] = useState(0);
  const go = (d) => setI((x) => (x + d + Math.max(list.length, 1)) % Math.max(list.length, 1));
  const cur = list[i];
  return (
    <div onKeyDown={(e) => (e.key === 'ArrowLeft' ? go(-1) : e.key === 'ArrowRight' ? go(1) : null)} tabIndex={0} className="outline-none" aria-label={`${title} gallery`}>
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-900">
        <VehicleImage key={cur?.url} body={body} src={cur?.url} alt={cur?.alt || title} className="fade-in h-full w-full" eager />
        {list.length > 1 && (
          <>
            <button aria-label="Previous photograph" onClick={() => go(-1)} className="absolute left-0 top-1/2 -translate-y-1/2 bg-ink/70 px-3 py-4 text-lg text-bone backdrop-blur transition hover:bg-accent hover:text-ink">‹</button>
            <button aria-label="Next photograph" onClick={() => go(1)} className="absolute right-0 top-1/2 -translate-y-1/2 bg-ink/70 px-3 py-4 text-lg text-bone backdrop-blur transition hover:bg-accent hover:text-ink">›</button>
          </>
        )}
      </div>
      {list.length > 1 && (
        <div className="mt-2 grid grid-cols-5 gap-2">
          {list.map((im, n) => (
            <button key={im._id || im.url} onClick={() => setI(n)} aria-label={`Show photograph ${n + 1}`} className={`aspect-[16/10] overflow-hidden border-b-2 ${n === i ? 'border-accent' : 'border-transparent opacity-70 hover:opacity-100'}`}>
              <VehicleImage src={im.url} body={body} alt={title} className="h-full w-full" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
