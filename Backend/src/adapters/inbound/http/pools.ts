import express from 'express';
import { pool } from '../../../infrastructure/db/pool';

type MemberInput = { shipId: string; cb_before: number; };

export function createPoolsRouter() {
  const router = express.Router();

  router.post('/pools', async (req, res) => {
    const { year, members } = req.body as { year: number; members: MemberInput[] };
    if (typeof year !== 'number' || !Array.isArray(members)) return res.status(400).json({ error: 'year and members required' });

    const sum = members.reduce((s, m) => s + Number(m.cb_before), 0);
    if (sum < 0) return res.status(400).json({ error: 'Sum of CB before must be >= 0' });

    // greedy allocation: sort surpluses desc, deficits asc
    const surplus = members.filter(m => m.cb_before > 0).map(m => ({ ...m }));
    const deficits = members.filter(m => m.cb_before < 0).map(m => ({ ...m }));

    surplus.sort((a,b) => b.cb_before - a.cb_before);
    deficits.sort((a,b) => a.cb_before - b.cb_before); // more negative first

    const afterMap: Record<string, number> = {};
    // initialize
    for (const m of members) afterMap[m.shipId] = m.cb_before;

    for (const d of deficits) {
      let need = -d.cb_before; // positive number to cover
      for (const s of surplus) {
        if (need <= 0) break;
        if (s.cb_before <= 0) continue;
        const transfer = Math.min(s.cb_before, need);
        s.cb_before -= transfer;
        need -= transfer;
        afterMap[d.shipId] += transfer;
        afterMap[s.shipId] -= transfer;
      }
      if (need > 0) {
        // couldn't fully cover -> invalid state per strict rules (shouldn't happen due to prior sum check)
        return res.status(500).json({ error: 'unable to allocate fully despite sum>=0' });
      }
    }

    // Validate rules
    for (const m of members) {
      if (m.cb_before < 0 && afterMap[m.shipId] < m.cb_before) {
        return res.status(400).json({ error: 'deficit ship worsened' });
      }
      if (m.cb_before > 0 && afterMap[m.shipId] < 0) {
        return res.status(400).json({ error: 'surplus ship turned negative' });
      }
    }

    // persist pool
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const ins = await client.query('INSERT INTO pools (year) VALUES ($1) RETURNING id', [year]);
      const poolId = ins.rows[0].id;
      for (const m of members) {
        await client.query(
          'INSERT INTO pool_members (pool_id, ship_id, cb_before, cb_after) VALUES ($1,$2,$3,$4)',
          [poolId, m.shipId, m.cb_before, afterMap[m.shipId]]
        );
      }
      await client.query('COMMIT');
      res.json({
        poolId,
        members: members.map(m => ({ shipId: m.shipId, cb_before: m.cb_before, cb_after: afterMap[m.shipId] })),
        sum
      });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  });

  return router;
}
