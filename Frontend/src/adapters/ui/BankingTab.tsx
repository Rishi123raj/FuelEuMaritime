import React, { useState } from 'react';
import { api } from '../infrastructure/apiClient';

export default function BankingTab() {
  const [shipId, setShipId] = useState('');
  const [year, setYear] = useState<number | ''>('');
  const [cb, setCb] = useState<any>(null);
  const [amount, setAmount] = useState<number>(0);
  const [message, setMessage] = useState('');

  const loadCB = async () => {
    if (!shipId || !year) return setMessage('shipId & year required');
    try {
      const r = await api.getCB(shipId, Number(year));
      setCb(r);
      setMessage('');
    } catch (e:any) {
      setMessage(e?.response?.data?.error || e.message);
    }
  };

  const bank = async () => {
    if (!cb) return setMessage('Load CB first');
    if (amount <= 0) return setMessage('amount > 0 required');
    try {
      await api.bank(shipId, Number(year), amount);
      setMessage('Banked');
      await loadCB();
    } catch (e:any) {
      setMessage(e?.response?.data?.error || e.message);
    }
  };

  const apply = async () => {
    if (!cb) return setMessage('Load CB first');
    if (amount <= 0) return setMessage('amount > 0 required');
    try {
      const res = await api.applyBank(shipId, Number(year), amount);
      setMessage(`Applied: ${res.applied}`);
      await loadCB();
    } catch (e:any) {
      setMessage(e?.response?.data?.error || e.message);
    }
  };

  return (
    <div>
      <div className="flex gap-2 mb-2">
        <input placeholder="shipId (e.g. R001)" value={shipId} onChange={e=>setShipId(e.target.value)} className="border p-1 rounded" />
        <input placeholder="year" value={year} onChange={e=>setYear(Number(e.target.value))} className="border p-1 rounded" />
        <button className="bg-blue-600 text-white px-2 rounded" onClick={loadCB}>Get CB</button>
      </div>
      {cb && (
        <div className="mb-2">
          <div>CB Before: {cb.cb_before}</div>
        </div>
      )}
      <div className="flex gap-2 mb-2">
        <input type="number" value={amount} onChange={e=>setAmount(Number(e.target.value))} className="border p-1 rounded" />
        <button className="bg-green-600 text-white px-2 rounded" onClick={bank} disabled={!cb || cb.cb_before <= 0}>Bank</button>
        <button className="bg-indigo-600 text-white px-2 rounded" onClick={apply} disabled={!cb || cb.cb_before <= 0}>Apply</button>
      </div>
      {message && <div className="text-sm text-red-600">{message}</div>}
    </div>
  );
}
