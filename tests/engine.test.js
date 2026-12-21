import test from 'node:test';
import assert from 'node:assert/strict';
import {analyze, mask, summary} from '../app/engine.js';

for (const [text, expected] of [
  ['Pay ₹950 today only', ['fee','pressure']],
  ['ఫీజు చెల్లించండి. ఓటీపీ పంపండి', ['fee','secret']],
  ['नौकरी पक्की है। तुरंत पैसे भेजें', ['fee','promise','pressure']],
  ['ओटीपी भेजें', ['secret']],
  ['fee kattandi', ['fee']],
  ['Share your UPI PIN', ['secret']],
  ['Please send a copy of your passport', ['identity']],
  ['Telegram only', ['channel']],
  ['Guaranteed placement', ['promise']],
  ['No registration fee. Never share your OTP.', []],
  ['Do not pay ₹500', []],
  ['Registration fee is not required', []],
  ['We never ask you to share your OTP', []],
  ['Never share your OTP. Pay ₹950', ['fee']],
  ['No registration fee, but send your OTP', ['secret']],
  ['Schedule an interview on Friday.', []],
  ['Pay\n₹500', ['fee']],
  ['Pay ₹400 or pay ₹500', ['fee']]
]) test(text, () => assert.deepEqual(analyze(text).findings.map(f => f.id), expected));

test('UTF-16 offsets survive whitespace normalization and emoji', () => {
  const text = '🔎 Send\nyour OTP';
  const hit = analyze(text).findings[0].matches[0];
  assert.equal(text.slice(hit.start, hit.end), 'Send\nyour OTP');
});
test('summary excludes content and counts repeats', () => {
  const result = summary(analyze('Pay ₹900. Pay ₹700. private@example.org'));
  assert.equal(result.signals[0].count, 2);
  assert.doesNotMatch(JSON.stringify(result), /900|700|private@/);
});
test('mask common identifiers', () => {
  assert.equal(mask('user@example.org 123456 ABCDE1234F'), '[hidden] [hidden] [hidden]');
});
test('invalid inputs', () => {
  for (const value of [null, '  ', 'x'.repeat(30001)]) assert.throws(() => analyze(value));
});
test('no binary safety verdict', () => {
  assert.deepEqual(['hello','act now','share OTP'].map(t => analyze(t).status), ['NO_MATCH','REVIEW','PAUSE']);
});
