import express from 'express';
import { RouteRepoPg } from '../../outbound/postgres/RouteRepoPg';
import { pool } from '../../../infrastructure/db/pool';
import { computeCB } from '../../../core/application/computeCB';
import { percentDiff, isCompliant } from '../../../core/application/compare';

export function createRoutesRouter() {
  const router = express.Router();
  const repo = new RouteRepoPg(pool);

  router.get('/routes', async (req, res) => {
    const all = await repo.getAll();
    res.json(all);
  });

  router.post('/routes/:id/baseline', async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: 'invalid id' });
    try {
      await repo.setBaseline(id);
      res.json({ ok: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  router.get('/routes/comparison', async (req, res) => {
    const year = req.query.year ? Number(req.query.year) : undefined;
    const baseline = year ? await repo.getBaselineForYear(year) : null;
    const resolvedBaseline = baseline ?? (await repo.getBaselineForYear(new Date().getFullYear()));
    if (!resolvedBaseline) {
      return res.status(404).json({ error: 'Baseline not found for year' });
    }
    const all = await repo.getAll();
    const comparisons = all
      .filter(r => r.id !== resolvedBaseline.id && (!year || r.year === year))
      .map(r => {
        const pd = percentDiff(resolvedBaseline.ghgIntensity, r.ghgIntensity);
        return {
          ...r,
          baselineGHG: resolvedBaseline.ghgIntensity,
          percentDiff: pd,
          compliant: isCompliant(r.ghgIntensity)
        };
      });
    res.json({ baseline: resolvedBaseline, comparison: comparisons });
  });

  // Compute compliance balance for a route/ship
  router.get('/compliance/cb', async (req, res) => {
    const shipId = String(req.query.shipId || '');
    const year = req.query.year ? Number(req.query.year) : undefined;
    if (!shipId || !year) return res.status(400).json({ error: 'shipId and year required' });

    // For simplicity: shipId matches route.route_id in this prototype
    const all = await repo.getAll();
    const route = all.find(r => r.routeId === shipId && r.year === year);
    if (!route) return res.status(404).json({ error: 'route not found' });

    const { cb_g, energyMJ } = computeCB(route.ghgIntensity, route.fuelConsumptionT);
    // persist snapshot
    await pool.query(
      'INSERT INTO ship_compliance (ship_id, year, cb_gco2eq) VALUES ($1,$2,$3)',
      [shipId, year, cb_g]
    );

    res.json({ shipId, year, cb_before: cb_g, energyMJ });
  });

  // Adjusted CB (after bank entries applied) - simplified
  router.get('/compliance/adjusted-cb', async (req, res) => {
    const year = req.query.year ? Number(req.query.year) : undefined;
    if (!year) return res.status(400).json({ error: 'year required' });

    // For each route in year compute cb and sum bank entries
    const all = (await repo.getAll()).filter(r => r.year === year);
    const result = [];
    for (const r of all) {
      const { cb_g } = computeCB(r.ghgIntensity, r.fuelConsumptionT);
      const bankRes = await pool.query('SELECT COALESCE(SUM(amount_gco2eq),0) as bank FROM bank_entries WHERE ship_id=$1 AND year=$2', [r.routeId, year]);
      const bank = Number(bankRes.rows[0].bank || 0);
      const adjusted = cb_g + bank; // bank is positive if previously banked
      result.push({
        shipId: r.routeId,
        cb_before: cb_g,
        bank,
        cb_after: adjusted
      });
    }
    res.json(result);
  });

  return router;
}
