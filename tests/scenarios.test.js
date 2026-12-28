import test from 'node:test';
import assert from 'node:assert/strict';
import {analyze} from '../app/engine.js';
import {cases, notes} from '../app/scenarios.js';

for (const lang of ['en','te','hi','ta','kn']) {
  test(lang+' pilot distinguishes reminders from requests',()=>{
    const results=cases[lang].map(text=>analyze(text));
    assert.deepEqual(results.map(r=>r.status),['NO_MATCH','PAUSE','PAUSE','NO_MATCH','PAUSE']);
    for (const [index,id] of [[1,'secret'],[2,'fee'],[4,'secret']])
      assert.ok(results[index].findings.some(f=>f.id===id));
    assert.ok(notes[lang][2] && notes[lang][3]);
  });
}

test('a warning does not cancel a later code request',()=>{
  for (const warning of ['Never read out your OTP.', 'Do not share the 6 digit code.', 'Your six-digit code expires soon.']) {
    assert.equal(analyze(warning).status,'NO_MATCH');
    const res=analyze(warning+' But read back the 6-digit verification code.');
    assert.equal(res.status,'PAUSE');
    assert.deepEqual(res.findings[0].matches.map(m=>m.phrase),['read back the 6-digit verification code']);
  }
});
