import test from 'node:test';
import assert from 'node:assert/strict';
import {practiceGroups} from '../app/practice-data.js';
import {analyze,summary} from '../app/engine.js';

const examples=new Set();
for(const [status,fee,emails] of practiceGroups){
  for(const email of emails){
    examples.add(email);
    test(email,()=>{
      const result=analyze(email);
      assert.equal(result.internship?.status,status);
      assert.equal(result.findings.some(f=>f.id==='fee'),fee);
    });
  }
}
test('100 different examples',()=>assert.equal(examples.size,100));
test('No evidence or amounts in shared summary',()=>{
  const report=analyze('Internship. Stipend ₹8,000/month. Pay ₹900. a@b.in');
  assert.deepEqual(report.internship.amounts,['₹8,000/month']);
  assert.equal(report.status,'PAUSE');
  assert.deepEqual(summary(report).internship,{status:'paid'});
  assert.doesNotMatch(JSON.stringify(summary(report)),/8,000|900|a@b/);
});
test('Internship review can be requested for unlabelled mail',()=>{
  assert.equal(analyze('Interview tomorrow').internship,undefined);
  assert.equal(analyze('Interview tomorrow',{checkInternship:true}).internship.status,'unknown');
});
for (const [text,status] of [
  ['Internship stipend: 5000 per month','paid'],
  ['Internship with paid holidays','unknown'],
  ['Internship: stipend ₹5000. Revised stipend ₹7000.','conflict'],
  ['Internship. Monthly stipend TBD','unknown'],
  ['Stipend: pay ₹500 for access','unknown'],
  ['Internship stipend:\n₹12000 per month','paid'],
  ['Internship, no fixed stipend','unknown'],
  ['Internship. No fee. Certificate included.','unknown'],
  ['Internship, stipend ₹12,000/month plus a travel reimbursement of ₹3000','paid']
]) test(text,()=>assert.equal(analyze(text).internship.status,status));
test('Employer payment is distinct from an applicant fee',()=>{
  const result=analyze('Internship. We will pay ₹6000/month.');
  assert.equal(result.internship.status,'paid');
  assert.equal(result.status,'NO_MATCH');
});
