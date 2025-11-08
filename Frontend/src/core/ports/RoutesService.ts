export type RouteDTO = {
  id: number;
  routeId: string;
  vesselType: string;
  fuelType: string;
  year: number;
  ghgIntensity: number;
  fuelConsumptionT: number;
  distanceKm?: number;
  totalEmissionsT?: number;
  isBaseline?: boolean;
};
export interface RoutesService {
  getRoutes(): Promise<RouteDTO[]>;
  setBaseline(id: number): Promise<void>;
  getComparison(year?: number): Promise<{ baseline: RouteDTO; comparison: RouteDTO[] }>;
}
