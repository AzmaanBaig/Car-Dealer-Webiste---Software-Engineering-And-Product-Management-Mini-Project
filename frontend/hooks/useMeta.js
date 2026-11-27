'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

let cache = null;
export const resetMeta = () => { cache = null; };

// Manufacturers, categories, site info and booking rules from the backend (cached per page load).
export default function useMeta() {
  const [meta, setMeta] = useState(cache);
  useEffect(() => {
    if (cache) return;
    api.get('/meta').then((d) => { cache = d; setMeta(d); }).catch(() => {});
  }, []);
  return meta;
}
