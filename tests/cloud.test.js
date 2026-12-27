import test from 'node:test';
import assert from 'node:assert/strict';
import {preview,explain,copy} from '../app/cloud.js';

test('preview masks greetings, email, URL and long numbers before truncation',()=>{
 const text=preview('Dear Example User, call +91 98765 43210 or a@b.in https://example.org/secret ౧౨౩౪౫౬ '+ 'x'.repeat(3000));
 assert.equal(text.length,2200);
 assert.doesNotMatch(text,/Example|987|@|secret|౧/);
});
test('send edited text only and filter generated personal data',async()=>{
 const client={auth:{isSignedIn:()=>true},ai:{chat:async(messages,options)=>{
   assert.equal(options.model,'openai/gpt-4.1-mini');
   assert.match(messages[0].content,/Telugu/);
   assert.deepEqual(JSON.parse(messages[1].content),{message:'edited'});
   return {message:{content:'Avoid https://example.org'}};
 }}};
 assert.equal(await explain(client,'te','edited'),'Avoid [hidden]');
 assert.equal(Object.keys(copy).length,5);
});
test('invalid input and cancelled login never trigger generation',async()=>{
 let calls=0;
 const client={auth:{isSignedIn:()=>false,signIn:async()=>{}},ai:{chat:()=>calls++}};
 for(const text of ['','x'.repeat(2201),'test']) await assert.rejects(explain(client,'en',text));
 assert.equal(calls,0);
});
test('reject empty replies',async()=>{
 await assert.rejects(explain({auth:{isSignedIn:()=>true},ai:{chat:()=>({message:{content:''}})}},'hi','test'));
});

import {deviceReview,messages} from '../app/ai-state.js';
test('expired jobs and signed-out sessions never auto-login or generate',async()=>{
 const job=new AbortController();
 let calls=0;
 const client={auth:{isSignedIn:()=>false,signIn:()=>calls++},ai:{chat:()=>calls++}};
 await assert.rejects(explain(client,'en','example'),/sign-in/);
 job.abort();
 await assert.rejects(explain(client,'en','example',job.signal),{name:'AbortError'});
 assert.equal(calls,0);
});
test('read text blocks only and mask replies',async()=>{
 const client={auth:{isSignedIn:()=>true},ai:{chat:()=>({message:{content:[
   {type:'text',text:'Check'}, {type:'reasoning',text:'private'},
   {type:'text',text:'https://example.org'}
 ]}})}};
 assert.equal(await explain(client,'en','sample'),'Check\n[hidden]');
});
test('device download requires an explicit second action',async()=>{
 let sessions=0,destroyed=0;
 const model={availability:async()=>'downloadable',create:async()=>{
   sessions++;
   return {prompt:async()=> '  reply ',destroy(){destroyed++}};
 }};
 const run=allow=>deviceReview(model,{},allow,new AbortController().signal,()=>{});
 assert.equal((await run(false)).state,'downloadable');
 assert.equal(sessions,0);
 assert.equal((await run(true)).answer,'reply');
 assert.equal(destroyed,1);
});
test('unsupported devices fall back locally in all languages',async()=>{
 assert.equal((await deviceReview(undefined,{},false,new AbortController().signal)).state,'unsupported');
 for(const locale of Object.keys(copy)) assert.equal(messages[locale].length,11);
});
test('empty local replies trigger fallback and release the model',async()=>{
 let destroyed=false;
 const model={availability:async()=>'available',create:async()=>({
   prompt:async()=> ' ',destroy(){destroyed=true}
 })};
 await assert.rejects(deviceReview(model,{},false,new AbortController().signal),/Empty reply/);
 assert.ok(destroyed);
});

import {deviceStatus,allowance,wording} from '../app/availability.js';
test('capability probes never start a model or download',async()=>{
  let sessions=0;
  for(const state of ['available','downloading','downloadable','unavailable']){
    assert.equal(await deviceStatus({availability:()=>state,create(){sessions++;}}),state);
  }
  assert.equal(sessions,0);
  assert.equal(await deviceStatus(undefined),'unavailable');
  assert.equal(await deviceStatus({availability(){throw Error();},create(){}}),'unknown');
  for(const locale of Object.keys(copy))assert.ok(Object.values(wording(locale)).every(Boolean));
});
test('unknown quota is distinct from an exhausted account',()=>{
  for(const value of [undefined,null,'100',Infinity,NaN]){
    assert.equal(allowance({allowanceInfo:{remaining:value}}),'unknown');
  }
  assert.equal(allowance(), 'unknown');
  assert.equal(allowance({allowanceInfo:{remaining:-1}}),'empty');
  assert.equal(allowance({allowanceInfo:{remaining:0}}),'empty');
  assert.equal(allowance({allowanceInfo:{remaining:1}}),'positive');
});
