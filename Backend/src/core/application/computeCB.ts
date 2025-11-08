export const TARGET = 89.3368;
export const MJ_PER_TON = 41000;

export function computeCB(ghgIntensity: number, fuelConsumptionT: number) {
  const energyMJ = Number(fuelConsumptionT) * MJ_PER_TON;
  const cb_g = (TARGET - Number(ghgIntensity)) * energyMJ;
  return {
    cb_g,
    energyMJ
  };
}
