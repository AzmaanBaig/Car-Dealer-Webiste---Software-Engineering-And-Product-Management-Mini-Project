'use client';
import { useEffect, useState } from 'react';

// Dark intro screen: waits for the page to load (min ~1s) but never longer than 3s so the site stays usable.
export default function LoadingScreen() {
  const [show, setShow] = useState(true);
  const [fade, setFade] = useState(false);
  useEffect(() => {
    const start = Date.now();
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      setTimeout(() => { setFade(true); setTimeout(() => setShow(false), 600); }, Math.max(0, 1000 - (Date.now() - start)));
    };
    if (document.readyState === 'complete') finish(); else window.addEventListener('load', finish);
    const cap = setTimeout(finish, 3000);
    return () => { window.removeEventListener('load', finish); clearTimeout(cap); };
  }, []);
  if (!show) return null;
  return (
    <div role="status" aria-label="Loading" className={`fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-ink text-white transition-opacity duration-500 ${fade ? 'opacity-0' : 'opacity-100'}`}>
      <span className="font-serif text-3xl font-semibold tracking-logo">AUREX<span className="text-accent">.</span></span>
      <div className="h-px w-32 overflow-hidden bg-line"><div className="h-px w-2/5 bg-accent" style={{ animation: 'bar 1s infinite ease-in-out' }} /></div>
    </div>
  );
}
