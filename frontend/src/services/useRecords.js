/**
 * Shared store for the smart-feature modules.
 * Signed in → Supabase `farm_records` table. Guest → this device (localStorage).
 */
import { useCallback, useEffect, useState } from 'react';
import * as db from './db';
import { useAuth } from '../context/AuthContext';

const key = (kind) => `cs360:records:${kind}`;
const readLocal = (kind) => { try { return JSON.parse(localStorage.getItem(key(kind)) || '[]'); } catch { return []; } };
const writeLocal = (kind, rows) => { try { localStorage.setItem(key(kind), JSON.stringify(rows)); } catch { /* quota */ } };

export function useRecords(kind) {
  const { isAuthenticated } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setRecords(isAuthenticated ? await db.listRecords(kind) : readLocal(kind));
    } catch {
      setRecords(readLocal(kind));
    } finally { setLoading(false); }
  }, [kind, isAuthenticated]);

  useEffect(() => { reload(); }, [reload]);

  const add = useCallback(async (rec) => {
    const base = { kind, date: new Date().toISOString().slice(0, 10), amount: 0, data: {}, ...rec };
    if (isAuthenticated) {
      const row = await db.insertRecord(base);
      setRecords((p) => [row, ...p]);
      return row;
    }
    const row = { ...base, id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, createdAt: new Date().toISOString() };
    setRecords((p) => { const n = [row, ...p]; writeLocal(kind, n); return n; });
    return row;
  }, [kind, isAuthenticated]);

  const update = useCallback(async (id, patch) => {
    if (isAuthenticated && !String(id).startsWith('local-')) {
      const dbPatch = {};
      if (patch.data) dbPatch.data = patch.data;
      if (patch.title !== undefined) dbPatch.title = patch.title;
      if (patch.amount !== undefined) dbPatch.amount = patch.amount;
      const row = await db.updateRecord(id, dbPatch);
      setRecords((p) => p.map((r) => (r.id === id ? row : r)));
      return;
    }
    setRecords((p) => { const n = p.map((r) => (r.id === id ? { ...r, ...patch } : r)); writeLocal(kind, n); return n; });
  }, [kind, isAuthenticated]);

  const remove = useCallback(async (id) => {
    if (isAuthenticated && !String(id).startsWith('local-')) await db.deleteRecord(id);
    setRecords((p) => { const n = p.filter((r) => r.id !== id); if (!isAuthenticated) writeLocal(kind, n); return n; });
  }, [kind, isAuthenticated]);

  return { records, loading, add, update, remove, reload, isCloud: isAuthenticated };
}

/** Read another module's records (e.g. ProofBook timeline pulls from all kinds). */
export function readAllLocal(kinds) { return kinds.flatMap(readLocal); }
