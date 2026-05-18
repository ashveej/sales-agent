import { useState, useEffect, useCallback } from 'react';
const BASE = '';
export function useBriefing() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const fetch_ = useCallback(async () => {
    setLoading(true);
    try { const res = await fetch(`${BASE}/api/briefing`); if (!res.ok) throw new Error('Failed'); setData(await res.json()); }
    catch (e) { setError(e.message); } finally { setLoading(false); }
  }, []);
  useEffect(() => { fetch_(); }, [fetch_]);
  return { data, loading, error, refresh: fetch_ };
}
export function useEmails() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch(`${BASE}/api/emails`).then(r => r.json()).then(setData).finally(() => setLoading(false)); }, []);
  return { data, loading };
}
export function useTasks() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch(`${BASE}/api/tasks`).then(r => r.json()).then(setData).finally(() => setLoading(false)); }, []);
  return { data, loading };
}
export function useAtRisk() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch(`${BASE}/api/at-risk`).then(r => r.json()).then(setData).finally(() => setLoading(false)); }, []);
  return { data, loading };
}
export async function sendChatMessage(sessionId, message) {
  const res = await fetch(`${BASE}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session_id: sessionId, message }) });
  if (!res.ok) throw new Error('Chat failed');
  return res.json();
}
