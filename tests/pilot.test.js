import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {analyze} from '../app/engine.js';
import {strings,advice} from '../app/languages.js';

for(const [text,status] of [
  ['Do not share your OTP or pay a registration fee.','NO_MATCH'],
  ['You do not have to pay ₹500.','NO_MATCH'],
  ['Do not share your OTP, but pay ₹500.','PAUSE'],
  ['You can start immediately.','NO_MATCH'],
  ['Respond immediately.','REVIEW'],
  ['Use your personal bank account to receive funds.','PAUSE'],
  ['Please receive and forward packages.','PAUSE'],
  ['Never reship packages.','NO_MATCH'],
  ['ஓடிபி அனுப்பவும்','PAUSE'],
  ['பணம் அனுப்பவும்','PAUSE'],
  ['ಹಣ ಕಳುಹಿಸಿ','PAUSE'],
  ['ಒಟಿಪಿ ಕಳುಹಿಸಿ','PAUSE'],
  ['ఓటీపీ పంపండి అని ఎవరైనా అడిగితే పంపకండి','NO_MATCH']
]) test(text,()=>assert.equal(analyze(text).status,status));
test('All five locales include the action strings',()=>{
  for(const locale of ['hi','te','ta','kn']){
    assert.deepEqual(Object.keys(strings[locale]),Object.keys(strings.en));
    for(const id of ['fee','secret','transfer','identity','pressure','promise','link','sender','channel'])
      assert.equal(advice[locale][id].length,2);
  }
});
test('Extension needs no host, clipboard or browsing permissions',()=>{
  const manifest=JSON.parse(fs.readFileSync('app/manifest.json','utf8'));
  for(const key of ['permissions','host_permissions','content_scripts']) assert.ok(!manifest[key]?.length);
  assert.ok(manifest.commands._execute_action);
});
for (const [text,status] of [
  ['ஓடிபி அனுப்பவும் என்று கேட்டால் அனுப்பாதீர்கள்','NO_MATCH'],
  ['ஒப்பந்தத்திற்கு ஓடிபி அனுப்பவும்','PAUSE'],
  ['ಒಟಿಪಿ ಕಳುಹಿಸಿ ಎಂದು ಕೇಳಿದರೆ ಕಳುಹಿಸಬೇಡಿ','NO_MATCH'],
  ['ಒಪ್ಪಂದಕ್ಕಾಗಿ ಒಟಿಪಿ ಕಳುಹಿಸಿ','PAUSE'],
  ['Internship ki OTP share cheyandi','PAUSE'],
  ['OTP share cheyakandi','NO_MATCH'],
  ['We will pay ₹5000 as a stipend','NO_MATCH']
]) test(text,()=>assert.equal(analyze(text).status,status));
