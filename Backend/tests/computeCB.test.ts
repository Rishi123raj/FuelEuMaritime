import { describe, it, expect } from 'vitest';
import { computeCB } from '../src/core/application/computeCB';

describe('computeCB', () => {
  it('calculates surplus for lower intensity', () => {
    const res = computeCB(88, 4800);
    expect(res.cb_g).toBeGreaterThan(0);
  });
  it('calculates deficit for higher intensity', () => {
    const res = computeCB(93.5, 5100);
    expect(res.cb_g).toBeLessThan(0);
  });
});
