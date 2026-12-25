export type MatchOutcome = 'L' | 'D' | 'W';

export interface TeamStanding {
  team: string;
  played: number;
  points: number;
  goalDiff: number;
}

/**
 * Counts consecutive trailing losses ('L') from the most recent matches.
 * A win ('W') or draw ('D') immediately resets the active losing streak to 0.
 */
export function computeConsecutiveLosingStreak(results: readonly MatchOutcome[]): number {
  let streak = 0;
  for (let i = results.length - 1; i >= 0; i -= 1) {
    if (results[i] === 'L') {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

/**
 * Computes points delta between a target club and the safety line (17th place).
 */
export function computeRelegationDelta(
  standings: readonly TeamStanding[],
  targetTeam: string,
  safetyRankIndex = 0
): { rank: number; pointsToSafety: number; isSecondFromBottom: boolean } {
  const sorted = [...standings].sort(
    (a, b) => b.points - a.points || b.goalDiff - a.goalDiff
  );
  const idx = sorted.findIndex((t) => t.team === targetTeam);
  if (idx === -1) {
    return { rank: -1, pointsToSafety: 0, isSecondFromBottom: false };
  }
  const safetyClub = sorted[safetyRankIndex];
  const targetClub = sorted[idx];
  const pointsToSafety =
    safetyClub && targetClub ? safetyClub.points - targetClub.points : 0;

  return {
    rank: idx + 1,
    pointsToSafety,
    isSecondFromBottom: idx === sorted.length - 2,
  };
}
