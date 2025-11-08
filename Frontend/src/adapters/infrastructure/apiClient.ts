import axios from 'axios';
import type { RouteDTO } from '../../core/ports/RoutesService';

const client = axios.create({ baseURL: '/api' });

export const api = {
  async getRoutes(): Promise<RouteDTO[]> {
    const r = await client.get('/routes');
    return r.data;
  },
  async setBaseline(id: number) {
    await client.post(`/routes/${id}/baseline`);
  },
  async getComparison(year?: number) {
    const q = year ? `?year=${year}` : '';
    const r = await client.get(`/routes/comparison${q}`);
    return r.data;
  },
  async getCB(shipId: string, year: number) {
    const r = await client.get('/compliance/cb', { params: { shipId, year } });
    return r.data;
  },
  async getAdjustedCB(year: number) {
    const r = await client.get('/compliance/adjusted-cb', { params: { year } });
    return r.data;
  },
  async bank(shipId: string, year: number, amount_g: number) {
    const r = await client.post('/banking/bank', { shipId, year, amount_g });
    return r.data;
  },
  async applyBank(shipId: string, year: number, amount_g: number) {
    const r = await client.post('/banking/apply', { shipId, year, amount_g });
    return r.data;
  },
  async createPool(payload: any) {
    const r = await client.post('/pools', payload);
    return r.data;
  }
};
