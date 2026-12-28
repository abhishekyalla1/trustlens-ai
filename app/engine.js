import {internship} from './internship.js?v=3.1.0';
// Each match is evidence for review, never a verdict about the sender.
const rules = [
  ['fee', 'Payment request', 'Pause before paying. Look up the employer independently and confirm its hiring policy.',
    /(?:\b(?:certificate|enrolment|enrollment|internship|platform|placement|course|registration|training|joining|interview|processing|application|verification|refundable|security|onboarding)\s+(?:fees?|deposit|charge|payment)\b|\b(?:pay|deposit|transfer|send)\s+(?:us\s+)?(?:₹|rs\.?|inr|\$)\s*\d[\d,]*|கட்டணம் செலுத்துங்கள்|பணம் அனுப்பவும்|ಶುಲ್ಕ ಪಾವತಿಸಿ|ಹಣ ಕಳುಹಿಸಿ|ఫీజు చెల్లించండి|డబ్బులు పంపండి|ఫీజు కట్టండి|\b(?:pay (?:a |the )?(?:fee|deposit)|(?:fee|fees|deposit|amount|money) (?:kattandi|pampandi|pay cheyandi)|(?:pay|send|transfer) \d{2,6} (?:rs|rupees|inr)|send money to unlock)\b|fee kattandi|पैसे भेजें|शुल्क जमा करें|फीस भरें)/giu],
  ['secret', 'Private code request', 'Keep codes and PINs private. Check the request directly in the official app.',
    /\b(?:read\s+(?:back|out)|send|tell|forward|share|provide|reply with|confirm)\s+(?:(?:me|us|your|the|a)\s+){0,3}(?:(?:six|6)[ -]digit\s+(?:verification\s+)?code|otp|pin|upi pin|password|cvv|verification code|one[- ]time password)\b|(?:otp|ఓటీపీ|ओटीपी|ஓடிபி|ಒಟಿಪಿ)\s*(?:அனுப்பவும்|கூறுங்கள்|ಕಳುಹಿಸಿ|ಹೇಳಿ|పంపండి|చెప్పండి|भेजें|बताएं|(?:share |send )?cheyandi|pampandi|bhejo)/giu],
  ['identity', 'Identity documents', 'Confirm who is collecting the document and why. Use a verified secure portal.',
    /\b(?:send|upload|share|provide)\s+(?:(?:your|a copy of|a|scanned)\s+){0,3}(?:aadha+r|pan card|passport|bank details)\b|ஆதார் அனுப்பவும்|ಆಧಾರ್ ಕಳುಹಿಸಿ|ఆధార్ పంపండి|आधार भेजें/giu],
  ['promise', 'Guaranteed outcome', 'Check the vacancy and the interview process on the employer’s careers page.',
    /\b(?:guaranteed (?:selection|job|placement)|100%\s*(?:selection|placement)|no interview(?: required)?|job guarantee)\b|வேலை உறுதி|ಉದ್ಯೋಗ ಖಚಿತ|ఉద్యోగం ఖాయం|नौकरी पक्की/giu],
  ['pressure', 'Time pressure', 'Give yourself time to verify before responding.',
    /\b(?:within \d+ (?:minutes?|hours?|mins?)|today only|act now|immediately|last chance)\b|உடனே|ತಕ್ಷಣ|వెంటనే|तुरंत/giu],
  ['channel', 'Chat-only contact', 'Find an independent contact on the organization’s own website.',
    /\b(?:(?:whatsapp|telegram) only|only (?:on|via) (?:whatsapp|telegram))\b|வாட்ஸ்அப் மட்டும்|ವಾಟ್ಸಾಪ್ ಮಾತ್ರ|వాట్సాప్ మాత్రమే|केवल व्हाट्सएप/giu]
];

function disclaimer(before, after) {
  // Keep a warning scoped to the same clause. A new request after "but" still counts.
  if (/\b(?:do not|never|don't|don’t)\s+(?:need|have)\s+to\s+(?:pay\s+(?:a\s+)?)?$/iu.test(before)) return true;
  if (/\b(?:do not|never|don't|don’t)\s+(?:share|send|give)\s+(?:your\s+)?(?:otp|pin|password)\s+or\s+(?:pay\s+(?:a\s+)?)?$/iu.test(before)) return true;
  if (/^\s*(?:cheyakandi|pampakandi|kattakandi|అని ఎవరైనా అడిగితే పంపకండి|అని అడిగితే నమ్మవద్దు|என்று கேட்டால் அனுப்பாதீர்கள்|ಎಂದು ಕೇಳಿದರೆ ಕಳುಹಿಸಬೇಡಿ)/u.test(after)) return true;
  return /(?:\b(?:never|no|do not|don't|don’t|not required to|will not|won't|avoid|does not|we do not)(?:\s+(?:ever|ask|you|to|for|pay|any|a|an|charge|require|your|the)){0,5}|కాదు|मत)\s*$/iu.test(before)
    || /^\s*(?:(?:is |are )?(?:not required|not charged|waived|prohibited|never required)|అవసరం లేదు|नहीं है)/iu.test(after);
}

export function mask(text) {
  return text.replace(/[\w.+-]{1,64}@[\w.-]+|https?:\/\/[^\s]+|\+?\d(?:[ -]?\d){3,}|\b[A-Z]{5}\d{4}[A-Z]\b/giu, '[hidden]');
}

export function analyze(text, {officialDomain = '', checkInternship = false} = {}) {
  if (typeof text !== 'string' || !text.trim() || text.length > 30000)
    throw new RangeError('Enter 1 to 30,000 characters.');
  const source = text.replace(/[\u00a0\u2007\u202f\t\r\n]/gu, ' ');
  const findings = [];
  for (const [id, title, advice, pattern] of rules) {
    const matches = [];
    for (const match of source.matchAll(pattern)) {
      const start = match.index, end = start + match[0].length;
      if (id==='fee' && /^pay\s+(?:₹|inr|rs|\$)/i.test(match[0]) &&
          /\b(?:we|employer|company) (?:will )?$/i.test(source.slice(Math.max(0,start-22),start))) continue;
      if (id==='pressure' && /^immediately$/i.test(match[0]) &&
          /\b(?:can start|available to start|position is available|available for work|start date[: ]+)\s*$/i.test(source.slice(Math.max(0,start-42),start))) continue;
      if (disclaimer(source.slice(Math.max(0, start - 90), start), source.slice(end, end + 40))) continue;
      matches.push({start, end, phrase: mask(text.slice(start, end))});
    }
    if (matches.length) findings.push({id, title, advice, matches});
  }
  const movement = [];
  for (const m of source.matchAll(/\b(?:use your (?:personal )?bank account to (?:receive|forward|transfer)|(?:reship|re-ship|receive and forward) (?:our |the )?(?:packages|parcels)|deposit (?:the |a |our )?(?:check|cheque) and (?:send|return|wire)|(?:pay|send) (?:a |the )?(?:fee|deposit) (?:to|before) (?:start|join|secure|receive))\b/giu)) {
    const start=m.index, end=start+m[0].length;
    if (!disclaimer(source.slice(Math.max(0,start-90),start),source.slice(end,end+40)))
      movement.push({start,end,phrase:m[0]});
  }
  if (movement.length) findings.push({id:'transfer',title:'Money or parcel forwarding',advice:'Do not move funds or parcels for an unverified employer.',matches:movement});
  const domains = inspectDomains(source, officialDomain, findings);
  const status = findings.some(f => ['fee','secret','transfer'].includes(f.id)) ? 'PAUSE'
    : findings.length ? 'REVIEW' : 'NO_MATCH';
  const terms=internship(text,checkInternship);
  return {version: '3.1.0', status, findings, domains, ...(terms && {internship:terms})};
}

// Deliberately omit source text, positions and matched phrases from exports.
export function summary({version, status, findings, internship}) {
  return {version, status, ...(internship && {internship:{status:internship.status}}), signals: findings.map(({id, title, advice, matches}) =>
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
