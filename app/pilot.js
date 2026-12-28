import {analyze} from './engine.js?v=pilot5';
import {strings,advice} from './languages.js?v=pilot5';
import {cases, notes} from './scenarios.js?v=1';
const $=id=>document.getElementById(id);
let step=0, answers=[];
function display() {
  const lang=$('language').value;
  $('case').lang=$('explanation').lang=lang;
  $('case').textContent=(step+1)+' / '+cases[lang].length+'   ·   '+cases[lang][step];
  $('explanation').textContent='';
  $('pause').disabled=$('routine').disabled=false;
  $('next').hidden=true;
}
function choose(value) {
  const lang=$('language').value;
  const result=analyze(cases[lang][step]);
  const tips=result.findings.map(f=>advice[lang]?.[f.id]?.[1] || f.advice);
  answers.push(value);
  $('pause').disabled=$('routine').disabled=$('language').disabled=true;
  $('explanation').textContent=[strings[lang][result.status],notes[lang][step],...tips,strings[lang].caution].filter(Boolean).join(' ');
  $('next').hidden=false;
  $('next').textContent=step===cases[lang].length-1?'Finish →':'Next →';
}
$('language').onchange=display;
$('pause').onclick=()=>choose('pause');
$('routine').onclick=()=>choose('routine');
$('next').onclick=()=>{
  if (++step<cases[$('language').value].length) {
    display();
    $('pause').focus();
    return;
  }
  $('finish').hidden=false;
  $('next').hidden=true;
  $('rating').focus();
};
$('rating').onchange=$('unclear').onchange=()=>{
  const rating=$('rating').value;
  const summary=['TrustLens student pilot · 5 cases v1', 'Language: '+$('language').value, 'Choices: '+answers.join(', '), 'Explanations: '+rating, 'Revisit: '+($('unclear').value || 'None selected')].join('\n');
  $('summary').textContent=rating?summary:'';
  $('feedback').hidden=!rating;
  $('feedback').href='https://github.com/abhishekyalla1/trustlens-ai/issues/new?'+new URLSearchParams({title:'Student pilot feedback',body:summary});
};
display();
