import {deviceStatus,wording} from './availability.js?v=3.2.0';
import {deviceReview,messages} from './ai-state.js?v=3.1.0';
import {showTerms,termsCopy,termsRow} from './terms-ui.js?v=3.1.0';
let localJob;
import { contextHint } from './context.js?v=2.1.0';
import { analyze, summary, mask, compareSender } from './engine.js?v=3.1.0';
import { strings, advice } from './languages.js?v=2.1.0';
import { makePDF } from './report.js?v=3.1.0';
import { scan } from './scan.js?v=2.1.0';

const $ = id => document.getElementById(id);
const input = $('input'), results = $('results');
const examples = {
  ta:'வேலை உறுதி. உடனே பணம் அனுப்பவும். ஓடிபி அனுப்பவும்.',
  kn:'ಉದ್ಯೋಗ ಖಚಿತ. ತಕ್ಷಣ ಹಣ ಕಳುಹಿಸಿ. ಒಟಿಪಿ ಕಳುಹಿಸಿ.',
  en: 'Congratulations! Pay ₹950 as a refundable deposit within 30 minutes. Share your OTP to activate your employee ID.',
  te: 'మీకు ఉద్యోగం ఖాయం. వెంటనే ఫీజు చెల్లించండి. ఓటీపీ పంపండి.',
  hi: 'आपकी नौकरी पक्की है। तुरंत पैसे भेजें। ओटीपी भेजें।'
};
let report, revision = 0, lang = 'en', t = strings.en;
function add(parent, tag, content, className = '') {
  const el = document.createElement(tag);
  el.textContent = content;
  el.className = className;
  parent.append(el);
  return el;
}
function reset() {
  $('localLabel').hidden=true;
  localJob?.abort();
  localJob=null;
  $('ai').textContent=t.ai;
  $('deviceDownload').hidden=true;
  resetCloud();
  revision++;
  report = null;
  $('actions').hidden = true;
  $('draft').textContent = $('error').textContent = '';
  $('counter').textContent = input.value.length.toLocaleString('en-US') + ' / 30,000';
  results.replaceChildren();
  const empty = add(results,'div','','empty');
  add(empty,'div','⌕','orbit');
  add(empty,'h2',t.empty);
  add(empty,'p',t.help);
}
const describe = f => advice[lang]?.[f.id] || [f.title,f.advice];
function review() {
  reset();
  try {
    const sender = $('sender').value.trim(), officialDomain = $('expected').value.trim();
    if (sender) compareSender(sender,officialDomain);
    const checkInternship = $('intern').open || !!$('listing').value.trim();
    report = analyze([input.value,sender].filter(Boolean).join('\n'),{officialDomain,checkInternship});
  } catch { $('error').textContent = t.invalid; return; }
  results.replaceChildren();
  const panel = add(results,'div','','status '+report.status);
  add(panel,'div',report.findings.length,'count');
  const detail = add(panel,'div','');
  add(detail,'h2',t[report.status]);
  add(detail,'small',t.signals+' · '+report.findings.length);
  if (!report.findings.length) add(results,'p',t.caution);
  showTerms(add,results,report,$('listing').value,lang);
  if (report.internship && $('expected').value.trim() && location.protocol!=='chrome-extension:') {
    const host=compareSender('careers@'+$('expected').value.trim()).host;
    const search=add(results,'a','Google ↗  site:'+host+' internship stipend','lookup');
    search.href='https://www.google.com/search?'+new URLSearchParams({q:'site:'+host+' internship stipend'});
    search.target='_blank';
    search.rel='noopener noreferrer';
  }
  for (const {host,result} of report.domains.addresses.slice(0,6))
    add(results,'p',host+' · '+t[result],'detail');
  if (report.domains.addresses.length) add(results,'small',t.limit);
  for (const {host,reasons} of report.domains.urls.slice(0,6))
    add(results,'p',host+' · '+(reasons.map(x=>t[x]).join(' · ') || t.caution),'detail');
  for (const item of report.findings) {
    const [title,action] = describe(item);
    const box = add(results,'article','');
    add(box,'strong',title);
    for (const match of item.matches.slice(0,3)) {
      if (match.reasons) add(box,'mark',match.reasons.map(x=>x==='invalid'?t.invalidLink:t[x]).join(' · '));
      else if (item.id !== 'sender') add(box,'mark',match.phrase);
    }
    if (item.matches.length > 3) add(box,'small',' + ' + (item.matches.length - 3));
    add(box,'p',action);
  }
  $('freeAdvice').disabled=false;
  $('freeAdvice').textContent=wording(lang).advice;
  $('localLabel').textContent=wording(lang).local;
  $('localLabel').hidden=false;
  $('actions').hidden = false;
  probeDevice();
  if (document.body.classList.contains('popup')) results.scrollIntoView({block:'start'});
}
function localize() {
  lang = $('locale').value;
  t = strings[lang];
  const labels=termsCopy(lang);
  $('termsTitle').textContent=labels[13];
  $('listingLabel').textContent=labels[7];
  $('listingNote').textContent=labels[8];
  $('exampleTerms').textContent=labels[12];
  const refresh = !!report;
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t[el.dataset.t]);
  input.placeholder=t.placeholder;
  const [pilot,scope]={
    en:['Try the student pilot →','Checks specific requests. It cannot verify a job listing.'],
    te:['విద్యార్థుల కోసం ట్రయల్ →','కొన్ని అభ్యర్థనలను మాత్రమే గుర్తిస్తుంది. ఉద్యోగం నిజమో కాదో నిర్ధారించదు.'],
    hi:['छात्र परीक्षण →','यह कुछ अनुरोध पहचानता है। नौकरी की पुष्टि नहीं करता।'],
    ta:['மாணவர் சோதனை →','சில கோரிக்கைகளை மட்டும் கண்டறியும். வேலையின் நம்பகத்தன்மையை உறுதி செய்யாது.'],
    kn:['ವಿದ್ಯಾರ್ಥಿಗಳ ಪರೀಕ್ಷೆ →','ಕೆಲವು ವಿನಂತಿಗಳನ್ನು ಮಾತ್ರ ಗುರುತಿಸುತ್ತದೆ. ಉದ್ಯೋಗದ ಸತ್ಯಾಸತ್ಯತೆಯನ್ನು ದೃಢಪಡಿಸುವುದಿಲ್ಲ.']
  }[lang];
  $('pilot').textContent=pilot;
  $('scope').textContent=scope;
  input.setAttribute('aria-label',t.input);
  refresh ? review() : reset();
}
$('locale').onchange=localize;
function theme(dark) {
  document.documentElement.toggleAttribute('data-dark',dark);
  $('theme').textContent = dark?'☀':'☾';
}
theme(matchMedia('(prefers-color-scheme:dark)').matches);
$('theme').onclick=()=>theme(!document.documentElement.hasAttribute('data-dark'));
for (const el of [input,$('listing'),$('sender'),$('expected')]) el.oninput=reset;
function dropExample(){
  if($('listing').dataset.example){
    $('listing').value='';
    delete $('listing').dataset.example;
  }
}
input.addEventListener('input',dropExample);
$('listing').addEventListener('input',()=>delete $('listing').dataset.example);
function clear() {
  $('listing').value='';
  delete $('listing').dataset.example;
  $('intern').open=false;
  input.value = $('expected').value = $('sender').value = '';
  reset();
}
$('clear').onclick=()=>{clear();input.focus();};
$('mask').onclick=()=>{
  input.value=mask(input.value);
  $('listing').value=mask($('listing').value);
  $('sender').value='';
  reset();
};
$('check').onclick=review;
$('exampleTerms').onclick=()=>{
  clear();
  $('intern').open=true;
  input.value='Design internship. Stipend up to ₹10,000/month based on targets. Pay a registration fee of ₹499 to confirm your place.';
  $('listing').value='Design internship. Fixed stipend ₹8,000/month. No registration fee.';
  $('listing').dataset.example='yes';
  review();
};
document.querySelectorAll('.samples button').forEach(button=>{
  button.onclick=()=>{clear();input.value=examples[button.lang];review();};
});
function download(blob,ext) {
  const link=document.createElement('a');
  link.download='trustlens-report.'+ext;
  link.href=URL.createObjectURL(blob);
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),5000);
}
$('save').onclick=()=>download(new Blob([JSON.stringify(summary(report),null,2)],{type:'application/json'}),'json');
$('download').onclick=()=>{
  const rows=report.findings.map(f=>{const [title,detail]=describe(f);return [title+' × '+f.matches.length,detail];});
  if (!rows.length) rows.push([t.caution,t.limit]);
  if(report.internship) rows.unshift(termsRow(lang,report.internship));
  download(makePDF(t[report.status],rows,t.note,lang),'pdf');
};
let probe=0;
async function probeDevice(){
  const id=++probe, token=revision, w=wording(lang);
  const status=$('deviceStatus');
  status.textContent=w.device+' …';
  let timer;
  const state=await Promise.race([
    deviceStatus(globalThis.LanguageModel),
    new Promise(resolve=>{timer=setTimeout(()=>resolve('unknown'),4000);})
  ]);
  clearTimeout(timer);
  if(id!==probe || token!==revision || localJob)return;
  status.textContent=w.device+' · '+w[state];
  $('deviceDownload').hidden=state!=='downloadable';
  $('deviceDownload').textContent=messages[lang][1];
}
$('freeAdvice').onclick=()=>{
  if(!localJob)runLocal(false,true);
};
async function runLocal(allowDownload, guidanceOnly=false){
  const w=wording(lang);
  const token=revision;
  const mode=report.findings.map(f=>f.title);
  const hint=contextHint(input.value);
  const tips=report.findings.map(f=>describe(f)[1]);
  const extra=advice[lang]?.[hint]?.[1] || {fee:'Independently confirm whether payment is required.',secret:'Keep verification codes private.',identity:'Check why identity documents are needed.'}[hint];
  if (extra) tips.unshift(extra);
  const context=[...new Set(tips)].join(' ') || t.caution;
  const labels=messages[lang],button=$('ai'),download=$('deviceDownload');
  if(guidanceOnly){
    $('draft').textContent=w.local+' · '+context;
    return;
  }
  probe++;
  $('freeAdvice').disabled=true;
  $('deviceStatus').textContent=w.device+' …';
  const job=localJob=new AbortController();
  button.textContent=labels[10];
  download.hidden=true;
  $('draft').textContent=t.loading;
  let timer;
  const limit=ms=>{
    clearTimeout(timer);
    timer=setTimeout(()=>job.abort(),ms);
  };
  const progress=value=>{
    if(job.signal.aborted || job!==localJob)return;
    limit(180000);
    $('draft').textContent=labels[2]+(Number.isFinite(value)?' '+Math.round(value*100)+'%':'');
  };
  limit(45000);
  try{
    const result=await Promise.race([
      deviceReview(globalThis.LanguageModel,{signals:mode,message:preview(input.value)},allowDownload,job.signal,progress),
      new Promise((_,reject)=>job.signal.addEventListener('abort',()=>reject(job.signal.reason),{once:true}))
    ]);
    if(token!==revision || job!==localJob)return;
    download.hidden=result.state!=='downloadable';
    download.textContent=labels[1];
    $('draft').textContent=result.state==='complete'?w.device+' · '+t.draft+' '+preview(result.answer):
      labels[download.hidden?0:9]+' '+context;
  }catch{
    if(token===revision && job===localJob)$('draft').textContent=labels[3]+' '+context;
  }finally{
    clearTimeout(timer);
    if(job===localJob){localJob=null;button.textContent=t.ai;$('freeAdvice').disabled=false;probeDevice();}
  }
}
$('ai').onclick=()=>localJob?localJob.abort():runLocal(false);
$('deviceDownload').onclick=()=>runLocal(true);
if(location.protocol==='chrome-extension:'){
  if (!location.search.includes('full=1')) {
    document.body.classList.add('popup');
    $('expand').hidden=false;
    $('expand').onclick=()=>window.open('index.html?full=1','_blank','noopener');
  }
  $('imports').hidden=true;
}
for(const [button,id] of [['readPDF','file'],['photo','image']]){
  $(button).onclick=()=>$(id).click();
  $(id).onchange=async()=>{
    const file=$(id).files[0];
    if(!file) return;
    $(id).value='';
    reset();
    const token=revision;
    $('error').textContent=t.busy;
    try{
      const text=await scan(file,lang,n=>{if(token===revision)$('error').textContent=t.busy+' '+n+'%';});
      if(!text.trim() || text.length>30000) throw Error();
      if(token===revision){dropExample();input.value=text;review();}
    } catch {if(token===revision)$('error').textContent=t.error;}
  };
}
input.addEventListener('keydown',event=>{
  if((event.ctrlKey || event.metaKey) && event.key==='Enter'){
    event.preventDefault();
    review();
  }
});
import {preview,copy} from './cloud.js?v=3.2.0';
let channel, timer;
function closeChannel(){
  clearTimeout(timer);
  channel?.close();
  channel=null;
}
function resetCloud(){
  closeChannel();
  $('cloudBox').open=false;
  $('editor').replaceChildren();
  $('cloudResult').textContent='';
  $('cloudBox').hidden=location.protocol==='chrome-extension:' || !globalThis.BroadcastChannel || !globalThis.crypto?.randomUUID;
  const labels=copy[lang];
  $('cloudTitle').textContent=labels[0];
  $('notice').textContent=labels[1];
  $('sendCloud').textContent=labels[2];
}
$('cloudBox').ontoggle=()=>{
  if(!$('cloudBox').open || $('preview'))return;
  const field=add($('editor'),'textarea','');
  field.id='preview';
  field.maxLength=2200;
  field.autocomplete='off';
  field.spellcheck=false;
  field.value=preview(input.value);
  field.oninput=()=>{
    closeChannel();
    $('cloudResult').textContent='';
    $('sendCloud').disabled=!field.value.trim();
  };
  field.oninput();
};
$('sendCloud').onclick=()=>{
  const text=$('preview')?.value;
  if(!text?.trim() || !report) return;
  closeChannel();
  const id=crypto.randomUUID(),labels=copy[lang],out=$('cloudResult');
  const link=channel=new BroadcastChannel(id);
  let sent=false;
  out.textContent=labels[4];
  const expire=(ms,index)=>{
    clearTimeout(timer);
    timer=setTimeout(()=>{if(channel===link){closeChannel();out.textContent=messages[lang][index];}},ms);
  };
  expire(15000,8);
  link.onmessage=({data})=>{
    if(channel!==link) return;
    if(data==='ready' && !sent){
      sent=true;
      expire(300000,6);
      link.postMessage({text,lang,dark:document.documentElement.hasAttribute('data-dark')});
    } else if(sent && data?.closed){
      out.textContent=wording(lang).fallback;
      closeChannel();
    } else if(sent && typeof data?.status==='string'){
      out.textContent=data.status;
    } else if(sent && data && (data.error || typeof data.answer==='string')){
      out.textContent=data.error?(messages[lang][data.error]||labels[5]):wording(lang).cloud+' · GPT-4.1 mini · '+labels[6]+'\n'+data.answer;
      closeChannel();
    }
  };
  window.open('review.html?v=3.2.0#'+id,'_blank','noopener,noreferrer');
};
localize();
