import { describe, expect, it } from 'vitest';
import { computeAsymmetricScore } from './hw2/SwipeDeck.jsx';
import { computeDisproportionalityMatrix, TRIBUNAL_CASES } from './hw3/tribunalData.js';
import { validateAppeal } from './hw3/AppealFormContext.jsx';
import { formatRemainingMs } from './hw3/useAppealSlaTimer.js';

describe('HW2: Asymmetric Score Derived State', () => {
  it('computes LIKE (+10), SUPER (+25), PASS (-5) cleanly', () => {
    const history = [
      { action: 'LIKE' },
      { action: 'SUPER' },
      { action: 'PASS' },
      { action: 'LIKE' },
    ];
    expect(computeAsymmetricScore(history)).toBe(40);
  });

  it('returns 0 for empty LIFO history stack', () => {
    expect(computeAsymmetricScore([])).toBe(0);
  });
});

describe('HW3: Disproportionality Derived Matrix', () => {
  it('computes ratios for Himass (3.0x) and TanVuu (2.4x)', () => {
    const matrix = computeDisproportionalityMatrix(TRIBUNAL_CASES);
    expect(matrix).toHaveLength(2);
    expect(matrix[0]).toMatchObject({
      id: 'himass',
      ratio: 3,
      excessDays: 120,
      severityBand: 'Severe Disproportionality',
      eligibleForFastTrack: true,
    });
    expect(matrix[1]).toMatchObject({
      id: 'tanvuu',
      ratio: 2.4,
      excessDays: 70,
      severityBand: 'Elevated Disproportionality',
      eligibleForFastTrack: true,
    });
  });
});

describe('HW3: Synchronous Appeal Form Validation (Zero useEffect)', () => {
  it('catches invalid email, cross-field mismatch, non-HTTPS URL, and short summary', () => {
    const errors = validateAppeal({
      appellantName: 'Bo',
      email: 'bad-email',
      confirmEmail: 'other@esports.vn',
      evidenceUrl: 'http://insecure.example.com',
      summary: 'Too short',
    });
    expect(errors.appellantName).toBeDefined();
    expect(errors.email).toBeDefined();
    expect(errors.confirmEmail).toBeDefined();
    expect(errors.evidenceUrl).toBeDefined();
    expect(errors.summary).toBeDefined();
  });

  it('returns zero errors for a fully valid appeal payload', () => {
    const errors = validateAppeal({
      appellantName: 'Dang Hoang Long',
      email: 'counsel@esports.vn',
      confirmEmail: 'counsel@esports.vn',
      evidenceUrl: 'https://tribunal.esports.vn/exhibits/himass-0412',
      summary: 'Penalty exceeds precedent baseline by 3.0x without prior strike notice.',
    });
    expect(Object.keys(errors)).toHaveLength(0);
  });
});

describe('HW3: Zero-Drift SLA Formatter', () => {
  it('formats milliseconds into HH:MM:SS and clamps negative deltas to 00:00:00', () => {
    expect(formatRemainingMs(3661 * 1000)).toBe('01:01:01');
    expect(formatRemainingMs(-5000)).toBe('00:00:00');
  });
});
