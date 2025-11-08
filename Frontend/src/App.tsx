import React, { useState } from 'react';
import RoutesTab from './adapters/ui/RoutesTab';
import CompareTab from './adapters/ui/CompareTab';
import BankingTab from './adapters/ui/BankingTab';
import PoolingTab from './adapters/ui/PoolingTab';

const tabs = ['Routes', 'Compare', 'Banking', 'Pooling'] as const;
type Tab = typeof tabs[number];

export default function App() {
  const [tab, setTab] = useState<Tab>('Routes');
  return (
    <div className="min-h-screen p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Fuel EU Compliance Dashboard</h1>
      </header>
      <nav className="mb-4">
        <div className="flex gap-2">
          {tabs.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-1 rounded ${t === tab ? 'bg-blue-600 text-white' : 'bg-white border'}`}
            >
              {t}
            </button>
          ))}
        </div>
      </nav>
      <main className="bg-white rounded shadow p-4">
        {tab === 'Routes' && <RoutesTab />}
        {tab === 'Compare' && <CompareTab />}
        {tab === 'Banking' && <BankingTab />}
        {tab === 'Pooling' && <PoolingTab />}
      </main>
    </div>
  );
}
