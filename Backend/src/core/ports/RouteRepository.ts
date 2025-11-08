import { Route } from '../domain/Route';

export interface RouteRepository {
  getAll(): Promise<Route[]>;
  getById(id: number): Promise<Route | null>;
  setBaseline(id: number): Promise<void>;
  getBaselineForYear(year: number): Promise<Route | null>;
}
