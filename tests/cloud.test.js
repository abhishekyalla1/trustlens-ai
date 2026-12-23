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
test('a sign-in completed after timeout cannot submit a prompt',async()=>{
 const job=new AbortController();
 let signed=false,finish,calls=0;
 const auth={isSignedIn:()=>signed,signIn:()=>new Promise(resolve=>{
   finish=()=>{signed=true;resolve()};
 })};
 const request=explain({auth,ai:{chat:()=>calls++}},'en','example',job.signal);
 job.abort();
 finish();
 await assert.rejects(request,{name:'AbortError'});
 assert.equal(calls,0);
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
