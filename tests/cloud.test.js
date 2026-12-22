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
