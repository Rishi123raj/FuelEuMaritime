import React, { useEffect, useState } from 'react';
import { api } from '../infrastructure/apiClient';

type Member = { shipId: string; cb_before: number; cb_after?: number; selected?: boolean; };

export default function PoolingTab() {
  const [year, setYear] = useState<number | ''>(2025);
  const [members, setMembers] = useState<Member[]>([]);
  const [message, setMessage] = useState('');
  const [preview, setPreview] = useState<Member[] | null>(null);

  useEffect(()=>{ if (year) load(); }, [year]);

  async function load() {
    if (!year) return;
    const res = await api.getAdjustedCB(Number(year));
    setMembers(res.map((r:any)=> ({ shipId: r.shipId, cb_before: Number(r.cb_before), selected: false })));
  }

  function toggle(id:string) {
    setMembers(prev => prev.map(m => m.shipId===id ? {...m, selected: !m.selected} : m));
  }

  function previewPool() {
    const sel = members.filter(m => m.selected);
    if (sel.length === 0) return setMessage('select members');
    const sum = sel.reduce((s, m) => s + m.cb_before, 0);
    if (sum < 0) return setMessage('Sum < 0 — invalid pool');
    // greedy allocate preview
    const surplus = sel.filter(s => s.cb_before > 0).map(s=>({...s}));
    const deficits = sel.filter(s => s.cb_before < 0).map(s=>({...s}));
    surplus.sort((a,b)=>b.cb_before - a.cb_before);
    deficits.sort((a,b)=>a.cb_before - b.cb_before);
    const after: Record<string, number> = {};
    for (const s of sel) after[s.shipId] = s.cb_before;
    for (const d of deficits) {
      let need = -d.cb_before;
      for (const s of surplus) {
        if (need <= 0) break;
        const transfer = Math.min(s.cb_before, need);
        s.cb_before -= transfer;
        need -= transfer;
        after[d.shipId] += transfer;
        after[s.shipId] -= transfer;
      }
      if (need > 0) return setMessage('Could not fully cover deficits');
    }
    setPreview(sel.map(s => ({ ...s, cb_after: after[s.shipId] })));
    setMessage('');
  }

  async function createPool() {
    if (!preview) return setMessage('No preview available');
    try {
      const payload = { year: Number(year), members: preview.map(p => ({ shipId: p.shipId, cb_before: p.cb_before })) };
      const res = await api.createPool(payload);
      setMessage('Pool created: ' + res.poolId);
      await load();
    } catch (e:any) {
      setMessage(e?.response?.data?.error || e.message);
    }
  }

  return (
    <div>
      <div className="flex gap-2 mb-2">
        <input className="border p-1 rounded" value={year as any} onChange={e=>setYear(Number(e.target.value))} />
        <button className="bg-blue-600 text-white px-2 rounded" onClick={load}>Reload</button>
      </div>
      <div className="mb-2">
        <table className="min-w-full">
          <thead><tr><th></th><th>shipId</th><th>cb_before</th></tr></thead>
          <tbody>
            {members.map(m => (
              <tr key={m.shipId} className="border-t">
                <td><input type="checkbox" checked={m.selected} onChange={()=>toggle(m.shipId)} /></td>
                <td>{m.shipId}</td>
                <td>{m.cb_before}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex gap-2 mb-2">
        <button className="bg-slate-600 text-white px-2 rounded" onClick={previewPool}>Preview Pool</button>
        <button className="bg-green-600 text-white px-2 rounded" onClick={createPool} disabled={!preview}>Create Pool</button>
      </div>

      {preview && (
        <div className="border p-2 rounded mb-2">
          <h3 className="font-semibold">Preview</h3>
          <table className="min-w-full">
            <thead><tr><th>shipId</th><th>cb_before</th><th>cb_after</th></tr></thead>
            <tbody>
              {preview.map(p=>(
                <tr key={p.shipId} className="border-t">
                  <td>{p.shipId}</td><td>{p.cb_before}</td><td>{p.cb_after}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {message && <div className="text-sm text-red-600">{message}</div>}
    </div>
  );
}
