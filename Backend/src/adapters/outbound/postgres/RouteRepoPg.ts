import { Pool } from 'pg';
import { Route } from '../../../core/domain/Route';
import { RouteRepository } from '../../../core/ports/RouteRepository';

export class RouteRepoPg implements RouteRepository {
  constructor(private pool: Pool) {}

  private map(row: any): Route {
    return {
      id: row.id,
      routeId: row.route_id,
      vesselType: row.vessel_type,
      fuelType: row.fuel_type,
      year: Number(row.year),
      ghgIntensity: Number(row.ghg_intensity),
      fuelConsumptionT: Number(row.fuel_consumption_tons),
      distanceKm: row.distance_km ? Number(row.distance_km) : undefined,
      totalEmissionsT: row.total_emissions_tons ? Number(row.total_emissions_tons) : undefined,
      isBaseline: !!row.is_baseline
    };
  }

  async getAll(): Promise<Route[]> {
    const res = await this.pool.query('SELECT * FROM routes ORDER BY id');
    return res.rows.map(r => this.map(r));
  }

  async getById(id: number): Promise<Route | null> {
    const res = await this.pool.query('SELECT * FROM routes WHERE id=$1', [id]);
    if (!res.rows[0]) return null;
    return this.map(res.rows[0]);
  }

  async setBaseline(id: number): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const row = await client.query('SELECT year FROM routes WHERE id=$1', [id]);
      if (row.rows.length === 0) throw new Error('Route not found');
      const year = row.rows[0].year;
      await client.query('UPDATE routes SET is_baseline = false WHERE year = $1', [year]);
      await client.query('UPDATE routes SET is_baseline = true WHERE id = $1', [id]);
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async getBaselineForYear(year: number): Promise<Route | null> {
    const res = await this.pool.query('SELECT * FROM routes WHERE year=$1 AND is_baseline = TRUE LIMIT 1', [year]);
    if (!res.rows[0]) return null;
    return this.map(res.rows[0]);
  }
}
