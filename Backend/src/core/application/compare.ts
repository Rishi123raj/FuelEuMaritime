export function percentDiff(baseline: number, comparison: number) {
  if (baseline === 0) return null;
  const pd = ((comparison / baseline) - 1) * 100;
  return pd;
}

export function isCompliant(ghgIntensity: number) {
  return ghgIntensity <= 89.3368;
}
