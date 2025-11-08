import React, { useEffect, useState } from 'react';
import { api } from '../infrastructure/apiClient';
import type { RouteDTO } from '../../core/ports/RoutesService';

export default function RoutesTab() {
  const [routes, setRoutes] = useState<RouteDTO[]>([]);
  const [filters, setFilters] = useState({ vesselType: '', fuelType: '', year: '' });
  useEffect(() => {
    api.getRoutes().then(setRoutes);
  }, []);

  const handleSetBaseline = async (id: number) => {
    await api.setBaseline(id);
    const updated = await api.getRoutes();
    setRoutes(updated);
  };

  const filtered = Array.isArray(routes)
  ? routes.filter(r =>
      (filters.vesselType ? r.vesselType === filters.vesselType : true) &&
      (filters.fuelType ? r.fuelType === filters.fuelType : true) &&
      (filters.year ? r.year === Number(filters.year) : true)
    )
  : [];


  return (
    <div>
      <div className="flex gap-2 mb-4">
        <input placeholder="vesselType" value={filters.vesselType} onChange={e => setFilters({ ...filters, vesselType: e.target.value })} className="border p-1 rounded" />
        <input placeholder="fuelType" value={filters.fuelType} onChange={e => setFilters({ ...filters, fuelType: e.target.value })} className="border p-1 rounded" />
        <input placeholder="year" value={filters.year} onChange={e => setFilters({ ...filters, year: e.target.value })} className="border p-1 rounded" />
      </div>
      <div className="overflow-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left">
              <th>routeId</th><th>vesselType</th><th>fuelType</th><th>year</th><th>ghgIntensity</th><th>fuelConsumption(t)</th><th>distance(km)</th><th>totalEmissions(t)</th><th>baseline</th><th>action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(r => (
              <tr key={r.id} className="border-t">
                <td>{r.routeId}</td><td>{r.vesselType}</td><td>{r.fuelType}</td><td>{r.year}</td><td>{r.ghgIntensity}</td><td>{r.fuelConsumptionT}</td><td>{r.distanceKm}</td><td>{r.totalEmissionsT}</td><td>{r.isBaseline ? '✅' : ''}</td>
                <td><button className="bg-blue-600 text-white px-2 py-1 rounded" onClick={() => handleSetBaseline(r.id)}>Set Baseline</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
