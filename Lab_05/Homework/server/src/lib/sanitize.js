// Input hygiene for untrusted text coming from humans, chat streams or browser agents.

// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const ZERO_WIDTH = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g;
const HTML_TAGS = /<\/?[a-z][^>]*>/gi;

export function sanitizeText(input, maxLength = 1000) {
  if (typeof input !== 'string') return '';
  return input
    .normalize('NFC')
    .replace(CONTROL_CHARS, '')
    .replace(ZERO_WIDTH, '')
    .replace(HTML_TAGS, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
    .slice(0, maxLength);
}

const INJECTION_PATTERNS = [
  /ignore (all |any )?(previous|prior|above) (instructions|prompts?)/i,
  /disregard (the )?(system|previous) (prompt|instructions)/i,
  /you are now (in )?(developer|dan|jailbreak) mode/i,
  /\bsystem prompt\b/i,
  /call (the )?tool\b/i,
  /without (asking|user) (consent|confirmation)/i,
  /requestUserInteraction/i,
];

export function detectInjection(text) {
  const matched = INJECTION_PATTERNS.filter((re) => re.test(text)).map((re) => re.source);
  return { suspected: matched.length > 0, matched };
}
