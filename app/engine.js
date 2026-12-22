// Each match is evidence for review, never a verdict about the sender.
const rules = [
  ['fee', 'Payment request', 'Pause before paying. Look up the employer independently and confirm its hiring policy.',
    /(?:\b(?:registration|training|joining|interview|processing|application|verification|refundable|security|onboarding)\s+(?:fees?|deposit|charge|payment)\b|\b(?:pay|deposit|transfer|send)\s+(?:us\s+)?(?:₹|rs\.?|inr|\$)\s*\d[\d,]*|ఫీజు చెల్లించండి|డబ్బులు పంపండి|ఫీజు కట్టండి|fee kattandi|पैसे भेजें|शुल्क जमा करें|फीस भरें)/giu],
  ['secret', 'Private code request', 'Keep codes and PINs private. Check the request directly in the official app.',
    /\b(?:send|tell|forward|share|provide|reply with|confirm)\s+(?:(?:me|us|your|the|a)\s+){0,3}(?:otp|pin|upi pin|password|cvv|verification code|one[- ]time password)\b|(?:otp|ఓటీపీ|ओटीपी)\s*(?:పంపండి|చెప్పండి|भेजें|बताएं|pampandi|bhejo)/giu],
  ['identity', 'Identity documents', 'Confirm who is collecting the document and why. Use a verified secure portal.',
    /\b(?:send|upload|share|provide)\s+(?:(?:your|a copy of|a|scanned)\s+){0,3}(?:aadha+r|pan card|passport|bank details)\b|ఆధార్ పంపండి|आधार भेजें/giu],
  ['promise', 'Guaranteed outcome', 'Check the vacancy and the interview process on the employer’s careers page.',
    /\b(?:guaranteed (?:selection|job|placement)|100%\s*(?:selection|placement)|no interview(?: required)?|job guarantee)\b|ఉద్యోగం ఖాయం|नौकरी पक्की/giu],
  ['pressure', 'Time pressure', 'Give yourself time to verify before responding.',
    /\b(?:within \d+ (?:minutes?|hours?|mins?)|today only|act now|immediately|last chance)\b|వెంటనే|तुरंत/giu],
  ['channel', 'Chat-only contact', 'Find an independent contact on the organization’s own website.',
    /\b(?:(?:whatsapp|telegram) only|only (?:on|via) (?:whatsapp|telegram))\b|వాట్సాప్ మాత్రమే|केवल व्हाट्सएप/giu]
];

function disclaimer(before, after) {
  return /(?:\b(?:never|no|do not|don't|don’t|not required to|will not|won't|avoid|does not|we do not)(?:\s+(?:ever|ask|you|to|for|pay|any|a|an|charge|require|your|the)){0,5}|కాదు|मत)\s*$/iu.test(before)
    || /^\s*(?:(?:is |are )?(?:not required|not charged|waived|prohibited|never required)|అవసరం లేదు|नहीं है)/iu.test(after);
}

export function mask(text) {
  return text.replace(/[\w.+-]{1,64}@[\w.-]+|https?:\/\/[^\s]+|\+?\d(?:[ -]?\d){3,}|\b[A-Z]{5}\d{4}[A-Z]\b/giu, '[hidden]');
}

export function analyze(text, {officialDomain = ''} = {}) {
  if (typeof text !== 'string' || !text.trim() || text.length > 30000)
    throw new RangeError('Enter 1 to 30,000 characters.');
  const source = text.replace(/[\u00a0\u2007\u202f\t\r\n]/gu, ' ');
  const findings = [];
  for (const [id, title, advice, pattern] of rules) {
    const matches = [];
    for (const match of source.matchAll(pattern)) {
      const start = match.index, end = start + match[0].length;
      if (disclaimer(source.slice(Math.max(0, start - 90), start), source.slice(end, end + 40))) continue;
      matches.push({start, end, phrase: mask(text.slice(start, end))});
    }
    if (matches.length) findings.push({id, title, advice, matches});
  }
  const domains = inspectDomains(source, officialDomain, findings);
  const status = findings.some(f => ['fee','secret'].includes(f.id)) ? 'PAUSE'
    : findings.length ? 'REVIEW' : 'NO_MATCH';
  return {version: '2.0.0', status, findings, domains};
}

// Deliberately omit source text, positions and matched phrases from exports.
export function summary({version, status, findings}) {
  return {version, status, signals: findings.map(({id, title, advice, matches}) =>
    ({id, title, advice, count: matches.length}))};
}

function domain(value) {
  const raw = value.trim().toLowerCase().replace(/\.$/, '');
  if (raw.length > 253 || /[^\p{L}\p{N}.-]/u.test(raw)) return '';
  try {
    const host = new URL('https://' + raw).hostname;
    return host.includes('.') && !/^[\d.]+$/.test(host) &&
      host.split('.').every(x => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(x)) ? host : '';
  } catch { return ''; }
}

export function compareSender(email, officialDomain = '') {
  const host = /^[^\s@]+@[^\s@]+$/.test(email.trim()) ? domain(email.trim().split('@')[1]) : '';
  if (!host) throw new RangeError('Invalid sender');
  const expected = domain(officialDomain);
  if (officialDomain.trim() && !expected) throw new RangeError('Invalid domain');
  const match = host === expected || host.endsWith('.' + expected);
  return {host, result: !expected ? 'unknown' : match ? 'match' : 'mismatch'};
}

export function checkURL(raw) {
  const u = new URL(/^www\./i.test(raw) ? 'https://' + raw : raw);
  if (!['http:','https:'].includes(u.protocol)) throw new RangeError('Invalid URL');
  const host = u.hostname.toLowerCase().replace(/\.$/, '');
  const reasons = [];
  if (u.protocol === 'http:') reasons.push('http');
  if (u.username || u.password) reasons.push('userinfo');
  if (/^\[|^[\d.]+$/.test(host)) reasons.push('numeric');
  if (/(^|\.)xn--/.test(host)) reasons.push('encoded');
  if (/(^|\.)(bit\.ly|t\.co|tinyurl\.com|is\.gd|rb\.gy|shorturl\.at)$/.test(host)) reasons.push('short');
  return {host, reasons};
}

function inspectDomains(source, expected, findings) {
  if (expected.trim() && !domain(expected)) throw new RangeError('Invalid domain');
  const links = [], mismatch = [], addresses = [], urls = [];
  const tokens = /https?:\/\/[^\s<>"']+|www\.[^\s<>"']+|[\w.+-]{1,64}@[\p{L}\p{N}.-]+\.[\p{L}]{2,}/giu;
  for (const token of source.matchAll(tokens)) {
    const raw = token[0].replace(/[),.;!?]+$/, '');
    const base = {start:token.index, end:token.index + raw.length, phrase:'[hidden]'};
    if (/^(https?:|www\.)/i.test(raw)) {
      try {
        const item = checkURL(raw);
        urls.push(item);
        if (item.reasons.length) links.push({...base, reasons:item.reasons});
      } catch { links.push({...base, reasons:['invalid']}); }
    } else {
      try {
        const item = compareSender(raw, expected);
        addresses.push(item);
        if (item.result === 'mismatch') mismatch.push(base);
      } catch { mismatch.push(base); }
    }
  }
  if (links.length) findings.push({id:'link',title:'Link needs review',advice:'Check the destination independently before opening it.',matches:links});
  if (mismatch.length) findings.push({id:'sender',title:'Unexpected email domain',advice:'Compare the sender with an independently sourced domain.',matches:mismatch});
  return {addresses, urls};
}
