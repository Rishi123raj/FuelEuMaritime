import express from 'express';
import { pool } from '../../../infrastructure/db/pool';
import { computeCB } from '../../../core/application/computeCB';

export function createBankingRouter() {
  const router = express.Router();

  router.get('/banking/records', async (req, res) => {
    const shipId = String(req.query.shipId || '');
    const year = req.query.year ? Number(req.query.year) : undefined;
    if (!shipId || !year) return res.status(400).json({ error: 'shipId and year required' });

    const rows = await pool.query('SELECT * FROM bank_entries WHERE ship_id=$1 AND year=$2 ORDER BY created_at', [shipId, year]);
    res.json(rows.rows);
  });

  router.post('/banking/bank', async (req, res) => {
    const { shipId, year, amount_g } = req.body;
    if (!shipId || !year || typeof amount_g !== 'number') return res.status(400).json({ error: 'shipId, year, amount_g required' });
    if (amount_g <= 0) return res.status(400).json({ error: 'amount must be positive' });

    // We skip complex checks: in a real system validate CB available
    await pool.query('INSERT INTO bank_entries (ship_id, year, amount_gco2eq) VALUES ($1,$2,$3)', [shipId, year, amount_g]);
    res.json({ ok: true });
  });

  router.post('/banking/apply', async (req, res) => {
    const { shipId, year, amount_g } = req.body;
    if (!shipId || !year || typeof amount_g !== 'number') return res.status(400).json({ error: 'shipId, year, amount_g required' });
    if (amount_g <= 0) return res.status(400).json({ error: 'amount must be positive' });

    // available bank
    const availRes = await pool.query('SELECT COALESCE(SUM(amount_gco2eq),0) as avail FROM bank_entries WHERE ship_id=$1 AND year=$2', [shipId, year]);
    const avail = Number(availRes.rows[0].avail || 0);
    if (amount_g > avail) return res.status(400).json({ error: 'amount exceeds available banked' });

    // apply -> record as negative bank entry (applied)
    await pool.query('INSERT INTO bank_entries (ship_id, year, amount_gco2eq) VALUES ($1,$2,$3)', [shipId, year, -amount_g]);
    // compute cb_before and cb_after
    // find latest compliance (for demo compute from route)
    const routeRes = await pool.query('SELECT * FROM routes WHERE route_id=$1 AND year=$2', [shipId, year]);
    if (!routeRes.rows[0]) return res.status(404).json({ error: 'route not found' });
    const r = routeRes.rows[0];
    const { cb_g } = computeCB(Number(r.ghg_intensity), Number(r.fuel_consumption_tons));
    const cb_after = cb_g + (avail - amount_g); // remaining bank is (avail - amount_g) added to cb
    res.json({ cb_before: cb_g, applied: amount_g, cb_after });
  });

  return router;
}
