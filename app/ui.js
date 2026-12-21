import { analyze, summary } from './engine.js';
const $ = id => document.getElementById(id);
const input = $('input'), results = $('results');
const examples = {
  en: 'Congratulations! Your job is confirmed. Pay ₹950 as a refundable deposit within 30 minutes. Share your OTP to activate your employee ID.',
  te: 'మీకు ఉద్యోగం ఖాయం. వెంటనే ఫీజు చెల్లించండి. ఓటీపీ పంపండి.',
  hi: 'आपकी नौकरी पक्की है। तुरंत पैसे भेजें। ओटीपी भेजें।'
};
const captions = {
  PAUSE: 'Pause before responding',
  REVIEW: 'Check these details',
  NO_MATCH: 'No known patterns found'
};
let report, revision = 0;
function add(parent, tag, content, className = '') {
  const el = document.createElement(tag);
  el.textContent = content;
  el.className = className;
  parent.append(el);
  return el;
}
function reset() {
  revision++;
  report = null;
  $('save').hidden = $('ai').hidden = true;
  $('draft').textContent = $('error').textContent = '';
  $('counter').textContent = input.value.length.toLocaleString('en-US') + ' / 30,000';
  results.replaceChildren();
  const empty = add(results,'div','','empty');
  add(empty,'div','⌕','lens');
  add(empty,'h2','Ready when you are');
  add(empty,'p','Matched phrases and suggested next steps will appear here.');
}
function review() {
  reset();
  try { report = analyze(input.value); }
  catch (err) { $('error').textContent = err.message; input.focus(); return; }
  results.replaceChildren();
  add(results,'h2', captions[report.status],report.status);
  if (!report.findings.length) add(results,'p','This does not confirm the message is genuine.');
  for (const item of report.findings) {
    const box = add(results,'article','');
    add(box,'strong',item.title);
    for (const match of item.matches.slice(0,3)) add(box,'mark',match.phrase);
    if (item.matches.length > 3) add(box,'small',' + ' + (item.matches.length - 3) + ' more');
    add(box,'p',item.advice);
  }
  $('save').hidden = false;
  $('ai').hidden = !report.findings.length || !globalThis.LanguageModel;
}
input.oninput = reset;
$('clear').onclick = () => { input.value = ''; reset(); input.focus(); };
$('check').onclick = review;
document.querySelectorAll('.samples button').forEach(button => {
  button.onclick = () => { input.value = examples[button.lang]; review(); };
});
$('save').onclick = () => {
  const link = document.createElement('a');
  link.download = 'trustlens-summary.json';
  link.href = URL.createObjectURL(new Blob([JSON.stringify(summary(report),null,2)], {type:'application/json'}));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
$('ai').onclick = async () => {
  const token = revision;
  const labels = report.findings.map(f => f.title).join(', ');
  let session;
  $('ai').disabled = true;
  $('draft').textContent = 'Preparing questions…';
  try {
    if (await LanguageModel.availability() !== 'available') throw Error();
    session = await LanguageModel.create();
    const answer = await session.prompt('Write two short questions for an independently verified HR office about these topics: ' + labels + '. Do not request personal information or provide links.');
    if (token === revision) $('draft').textContent = 'AI draft · Review before use. ' + answer;
  } catch {
    if (token === revision) $('draft').textContent = 'Local model unavailable. The rule report is unchanged.';
  } finally { session?.destroy(); $('ai').disabled = false; }
};
if (['localhost','127.0.0.1'].includes(location.hostname)) {
  fetch('/health').then(r => r.json()).then(data => {
    if (data.service === 'trustlens') $('pdfBox').hidden = false;
  }).catch(() => {});
}
$('pdf').onclick = () => $('file').click();
$('file').onchange = async () => {
  const file = $('file').files[0];
  if (!file) return;
  $('file').value = '';
  input.value = '';
  reset();
  const token = revision;
  $('error').textContent = 'Reading PDF on this device…';
  try {
    if (file.size > 2000000) throw Error();
    const res = await fetch('/pdf', {method:'POST', body:file, redirect:'error'});
    if (!res.ok) throw Error();
    const data = await res.json();
    if (revision === token) { input.value = data.text; review(); }
  } catch {
    if (revision === token) $('error').textContent = 'Use an unlocked text PDF up to 2 MB, 10 pages and 30,000 characters.';
  }
};
reset();
if (location.protocol === "chrome-extension:") document.body.style.width = "420px";
