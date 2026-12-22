import {analyze} from './engine.js?v=2.1.0';
import {strings,advice} from './languages.js?v=2.1.0';
const cases={
  en:['Your interview is on Monday. No registration fee is required.', 'Send your OTP to confirm your slot.', 'No registration fee. Pay ₹500 within 10 minutes.'],
  te:['సోమవారం ఇంటర్వ్యూ ఉంది. రిజిస్ట్రేషన్ ఫీజు లేదు.', 'సీటు ఖరారు చేయడానికి ఓటీపీ పంపండి.', 'రిజిస్ట్రేషన్ ఉచితం. వెంటనే డబ్బులు పంపండి.'],
  hi:['सोमवार को इंटरव्यू है। कोई शुल्क नहीं है।','अपनी सीट के लिए ओटीपी भेजें।','पंजीकरण मुफ्त है। तुरंत पैसे भेजें।'],
  ta:['திங்கட்கிழமை நேர்காணல். கட்டணம் இல்லை.', 'இடத்தை உறுதிசெய்ய ஓடிபி அனுப்பவும்.', 'பதிவு இலவசம். உடனே பணம் அனுப்பவும்.'],
  kn:['ಸೋಮವಾರ ಸಂದರ್ಶನ. ಶುಲ್ಕ ಇಲ್ಲ.', 'ಸ್ಥಳ ಖಚಿತಪಡಿಸಲು ಒಟಿಪಿ ಕಳುಹಿಸಿ.', 'ನೋಂದಣಿ ಉಚಿತ. ತಕ್ಷಣ ಹಣ ಕಳುಹಿಸಿ.']
};
const $=id=>document.getElementById(id);
let step=0, answers=[];
function display() {
  $('case').textContent=(step+1)+' / 3   ·   '+cases[$('language').value][step];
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
  $('explanation').textContent=[strings[lang][result.status],...tips,strings[lang].caution].join(' ');
  $('next').hidden=false;
  $('next').textContent=step===2?'Finish →':'Next →';
}
$('language').onchange=display;
$('pause').onclick=()=>choose('pause');
$('routine').onclick=()=>choose('routine');
$('next').onclick=()=>{
  if (++step<3) return display();
  $('finish').hidden=false;
  $('next').hidden=true;
  $('rating').focus();
};
$('rating').onchange=()=>{
  const rating=$('rating').value;
  const summary=['TrustLens student pilot 2.1', 'Language: '+$('language').value, 'Choices: '+answers.join(', '), 'Explanations: '+rating].join('\n');
  $('summary').textContent=rating?summary:'';
  $('feedback').hidden=!rating;
  $('feedback').href='https://github.com/abhishekyalla1/trustlens-ai/issues/new?'+new URLSearchParams({title:'Student pilot feedback',body:summary});
};
display();
