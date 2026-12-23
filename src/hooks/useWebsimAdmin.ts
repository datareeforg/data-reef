import { useEffect, useState } from 'react';

// The backend (server.js /api/admin/me) says whether the signed-in Websim visitor is the project's admin (its owner).
let cached: Promise<boolean> | null = null;
const check = () => (cached ??= fetch('/api/admin/me')
  .then(r => (r.ok ? r.json() : { isAdmin: false }))
  .then(d => !!d.isAdmin)
  .catch(() => false));

export function useWebsimAdmin() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let on = true;
    check().then(v => { if (on) { setIsAdmin(v); setLoading(false); } });
    return () => { on = false; };
  }, []);
  return { isAdmin, loading };
}
