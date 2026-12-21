import test from 'node:test';
import assert from 'node:assert/strict';
import {analyze, compareSender, checkURL, mask, summary} from '../app/engine.js';
import {contextHint} from '../app/context.js';
import {strings} from '../app/languages.js';

test('Domain comparison respects label boundaries',()=>{
  assert.equal(compareSender('a@hr.example.org','example.org').result,'match');
  assert.equal(compareSender('a@notexample.org','example.org').result,'mismatch');
  assert.equal(compareSender('a@example.org.test','example.org').result,'mismatch');
  assert.equal(compareSender('a@example.org').result,'unknown');
  assert.throws(()=>compareSender('bad@','example.org'));
});
test('URL parsing checks the destination host',()=>{
  const link=checkURL('http://example.org@192.0.2.1/offer');
  assert.equal(link.host,'192.0.2.1');
  assert.deepEqual(link.reasons,['http','userinfo','numeric']);
  assert.deepEqual(checkURL('https://bit.ly/example').reasons,['short']);
  assert.deepEqual(checkURL('https://example.org').reasons,[]);
});
test('Summary does not include host or address',()=>{
  const r=analyze('a@example.org http://example.org/path',{officialDomain:'expected.org'});
  assert.deepEqual(r.findings.map(f=>f.id),['link','sender']);
  assert.equal(r.status,'REVIEW');
  assert.doesNotMatch(JSON.stringify(summary(r)),/example.org|path/);
});
test('Masking hides common fields',()=>{
  assert.equal(mask('a@example.org https://example.org/x 123456'), '[hidden] [hidden] [hidden]');
});
test('Context suggestions handle indirect requests',()=>{
  assert.equal(contextHint('Please send money to unlock the offer letter.'),'fee');
  assert.equal(contextHint('Never send money to unlock the offer letter.'),null);
  assert.equal(contextHint('मोबाइल पर आया कोड बताओ'),'secret');
});
test('UI translations have matching keys',()=>{
  for(const locale of ['te','hi']) assert.deepEqual(Object.keys(strings[locale]),Object.keys(strings.en));
});
