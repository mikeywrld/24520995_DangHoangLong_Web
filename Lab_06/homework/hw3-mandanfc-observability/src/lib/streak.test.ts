import { describe, expect, it } from 'vitest';
import {
  computeConsecutiveLosingStreak,
  computeRelegationDelta,
  type TeamStanding,
} from './streak';

describe('Man Dan FC streak-edge regression tests', () => {
  it('counts trailing consecutive losses accurately', () => {
    expect(computeConsecutiveLosingStreak(['W', 'D', 'L', 'L', 'L', 'L', 'L'])).toBe(5);
  });

  it('resets consecutive losing streak to 0 after a win or draw', () => {
    expect(computeConsecutiveLosingStreak(['L', 'L', 'L', 'W'])).toBe(0);
    expect(computeConsecutiveLosingStreak(['L', 'L', 'D'])).toBe(0);
  });

  it('handles empty match history safely', () => {
    expect(computeConsecutiveLosingStreak([])).toBe(0);
  });

  it('identifies 2nd-from-bottom relegation rank and points delta to safety', () => {
    const bottomFour: TeamStanding[] = [
      { team: 'Westbridge FC', played: 18, points: 17, goalDiff: -9 },
      { team: 'Northport Utd', played: 18, points: 14, goalDiff: -14 },
      { team: 'Man Dan FC', played: 18, points: 11, goalDiff: -21 },
      { team: 'Rockbottom City', played: 18, points: 8, goalDiff: -27 },
    ];
    const delta = computeRelegationDelta(bottomFour, 'Man Dan FC', 0);
    expect(delta.isSecondFromBottom).toBe(true);
    expect(delta.pointsToSafety).toBe(6);
  });
});
