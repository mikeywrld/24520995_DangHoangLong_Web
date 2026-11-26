export const TRIBUNAL_CASES = [
  {
    id: 'himass',
    playerName: 'Himass',
    team: 'CERBERUS Esports (PUBG VN)',
    caseCode: 'FP-2026-HMS-01',
    rulingSummary: '180-day competitive suspension issued after automated replay telemetry flag (mock study data).',
    issuedPenaltyDays: 180,
    precedentBaselineDays: 60,
    priorWarnings: 0,
    evidenceExhibits: 4,
    slaHoursRemaining: 47.5,
    status: 'Appeal Window Open',
    keyFindings:
      'Replay frame 04:12 shows 14 ms server tick consistency and clean sightline acquisition; no third-party process hash detected.',
  },
  {
    id: 'tanvuu',
    playerName: 'TanVuu',
    team: 'All Gamers Global / VN Roster',
    caseCode: 'FP-2026-TVU-02',
    rulingSummary: '120-day suspension and prize forfeiture for disputed comms protocol breach (mock study data).',
    issuedPenaltyDays: 120,
    precedentBaselineDays: 50,
    priorWarnings: 0,
    evidenceExhibits: 3,
    slaHoursRemaining: 35.25,
    status: 'Under Expedited Review',
    keyFindings:
      'Voice log audit confirms verbal warning occurred post-match without prior written strike notice required by Section 4.2.',
  },
];

export function computeDisproportionalityMatrix(cases) {
  return cases.map((item) => {
    const ratio = Number((item.issuedPenaltyDays / item.precedentBaselineDays).toFixed(2));
    const excessDays = item.issuedPenaltyDays - item.precedentBaselineDays;
    let severityBand = 'Aligned';
    if (ratio >= 2.5) severityBand = 'Severe Disproportionality';
    else if (ratio >= 1.75) severityBand = 'Elevated Disproportionality';

    return {
      id: item.id,
      playerName: item.playerName,
      caseCode: item.caseCode,
      issuedPenaltyDays: item.issuedPenaltyDays,
      precedentBaselineDays: item.precedentBaselineDays,
      excessDays,
      ratio,
      severityBand,
      eligibleForFastTrack: ratio >= 2.0 && item.priorWarnings === 0,
    };
  });
}
