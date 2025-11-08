import React, { useEffect, useState } from 'react';
import { api } from '../infrastructure/apiClient';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function CompareTab() {
  const [data, setData] = useState<{ baseline: any | null; comparison: any[] }>({
    baseline: null,
    comparison: [],
  });

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const res = await api.getComparison();
    // Ensure comparison is always an array
    setData({
      baseline: res.baseline ?? null,
      comparison: Array.isArray(res.comparison) ? res.comparison : [],
    });
  };

  return (
    <div>
      <h2 className="text-lg font-semibold mb-2">Baseline vs Comparison</h2>

      {data.baseline && (
        <div className="mb-4 border p-2 rounded bg-slate-50">
          <strong>Baseline:</strong> {data.baseline.routeId} — GHG: {data.baseline.ghgIntensity} gCO₂e/MJ
        </div>
      )}

      {data.comparison.length > 0 && (
        <div style={{ height: 300 }} className="mb-4">
          <ResponsiveContainer>
            <BarChart data={data.comparison}>
              <XAxis dataKey="routeId" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="ghgIntensity" fill="#3182CE" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {data.comparison.length > 0 && (
        <table className="min-w-full text-sm">
          <thead>
            <tr>
              <th>routeId</th>
              <th>ghgIntensity</th>
              <th>% diff</th>
              <th>compliant</th>
            </tr>
          </thead>
          <tbody>
            {data.comparison.map((r: any) => (
              <tr key={r.id} className="border-t">
                <td>{r.routeId}</td>
                <td>{r.ghgIntensity}</td>
                <td>{r.percentDiff?.toFixed(2) ?? '—'}%</td>
                <td>{r.compliant ? '✅' : '❌'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
