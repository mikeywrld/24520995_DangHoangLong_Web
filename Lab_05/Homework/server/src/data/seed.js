// Illustrative evidence dataset for the Lab 5 #JusticeForHimassTanVuu storyline.
// Telemetry numbers are synthetic lab fixtures (see README "Data disclaimer").
// Ban timeline anchored on the Sept 23, 2026 ban date given in the Lab 5 brief (slide 19).

const GTV = 'https://storage.googleapis.com/gtv-videos-bucket/sample';

const series = (base, jitter, n = 16) =>
  Array.from({ length: n }, (_, i) => Number((base + Math.sin(i * 1.7) * jitter).toFixed(1)));

export const SEED_REELS = [
  {
    title: 'Handcam POV – Pochinki spray transfer, M416 + compensator',
    player: 'Himass',
    stage: 'PGS Group Stage',
    videoUrl: `${GTV}/ForBiggerBlazes.mp4`,
    posterColor: '#1e293b',
    fps: 60,
    verticalRecoilDeg: 14.2,
    telemetry: { fps: 60, verticalRecoilDeg: 14.2, syncOffsetMs: 0, recoilSeries: series(14.2, 1.1) },
    banTimeline: {
      serverBanAt: '2026-09-23T13:42:10.000Z',
      banReasonCode: 'AC-RECOIL-ANOMALY',
      handcamRecordedAt: '2026-09-23T13:41:58.400Z',
      handcamFrames: 3600,
    },
    endorsements: 128,
  },
  {
    title: 'Handcam POV – Final circle Beryl control, 4x scope',
    player: 'Himass',
    stage: 'PGS Grand Final',
    videoUrl: `${GTV}/ForBiggerEscapes.mp4`,
    posterColor: '#172554',
    fps: 59.6,
    verticalRecoilDeg: 17.8,
    telemetry: { fps: 59.6, verticalRecoilDeg: 17.8, syncOffsetMs: 4, recoilSeries: series(17.8, 1.6) },
    banTimeline: {
      serverBanAt: '2026-09-23T13:42:10.000Z',
      banReasonCode: 'AC-RECOIL-ANOMALY',
      handcamRecordedAt: '2026-09-21T11:05:12.000Z',
      handcamFrames: 5400,
    },
    endorsements: 96,
  },
  {
    title: 'Handcam POV – TanVuu AKM tap-fire, Erangel school',
    player: 'TanVuu',
    stage: 'PGS Group Stage',
    videoUrl: `${GTV}/ForBiggerFun.mp4`,
    posterColor: '#3b0764',
    fps: 60,
    verticalRecoilDeg: 21.5,
    telemetry: { fps: 60, verticalRecoilDeg: 21.5, syncOffsetMs: 2, recoilSeries: series(21.5, 2.2) },
    banTimeline: {
      serverBanAt: '2026-09-23T13:43:55.000Z',
      banReasonCode: 'AC-INPUT-MACRO',
      handcamRecordedAt: '2026-09-23T13:43:40.000Z',
      handcamFrames: 3600,
    },
    endorsements: 141,
  },
  {
    title: 'Handcam POV – TanVuu vehicle peek, Miramar ridge',
    player: 'TanVuu',
    stage: 'PNC Qualifier',
    videoUrl: `${GTV}/ForBiggerJoyrides.mp4`,
    posterColor: '#422006',
    fps: 57.2,
    verticalRecoilDeg: 19.1,
    telemetry: { fps: 57.2, verticalRecoilDeg: 19.1, syncOffsetMs: 18, recoilSeries: series(19.1, 2.8) },
    banTimeline: {
      serverBanAt: '2026-09-23T13:43:55.000Z',
      banReasonCode: 'AC-INPUT-MACRO',
      handcamRecordedAt: '2026-08-30T09:12:00.000Z',
      handcamFrames: 2700,
    },
    endorsements: 54,
  },
  {
    title: 'Handcam POV – Himass scrim warm-up, unstable capture card',
    player: 'Himass',
    stage: 'Ranked Scrim',
    videoUrl: `${GTV}/ForBiggerMeltdowns.mp4`,
    posterColor: '#450a0a',
    fps: 52.4,
    verticalRecoilDeg: 15.0,
    telemetry: { fps: 52.4, verticalRecoilDeg: 15.0, syncOffsetMs: 63, recoilSeries: series(15.0, 3.4) },
    banTimeline: {
      serverBanAt: '2026-09-23T13:42:10.000Z',
      banReasonCode: 'AC-RECOIL-ANOMALY',
      handcamRecordedAt: '2026-09-19T15:30:00.000Z',
      handcamFrames: 1800,
    },
    endorsements: 12,
  },
  {
    title: 'Handcam POV – TanVuu grand-final clutch, 1v3 compound',
    player: 'TanVuu',
    stage: 'PGS Grand Final',
    videoUrl: `${GTV}/ForBiggerBlazes.mp4`,
    posterColor: '#052e16',
    fps: 59.9,
    verticalRecoilDeg: 20.4,
    telemetry: { fps: 59.9, verticalRecoilDeg: 20.4, syncOffsetMs: 1, recoilSeries: series(20.4, 1.9) },
    banTimeline: {
      serverBanAt: '2026-09-23T13:43:55.000Z',
      banReasonCode: 'AC-INPUT-MACRO',
      handcamRecordedAt: '2026-09-22T12:00:00.000Z',
      handcamFrames: 7200,
    },
    endorsements: 203,
  },
];

export const SEED_MESSAGES = [
  {
    roomId: 'appeal-hub',
    text: 'Welcome! Post timestamps + reel IDs when you verify a handcam clip.',
    senderUid: 'system-moderator',
    senderName: 'S3T Moderator',
    role: 'moderator',
  },
  {
    roomId: 'hen-ho',
    text: 'Room rules: debate tactics, not people. Be kind, be specific.',
    senderUid: 'system-moderator',
    senderName: 'S3T Moderator',
    role: 'moderator',
  },
];
