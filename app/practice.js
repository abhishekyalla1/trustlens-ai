import {practiceGroups} from './practice-data.js';
import {analyze} from './engine.js?v=3.1.0';
import {termsRow} from './terms-ui.js?v=3.1.0';

const byId=id=>document.getElementById(id);
const cases=practiceGroups.flatMap(([status,fee,emails])=>emails.map(email=>{
  const result=analyze(email);
  return {email,status,fee,terms:result.internship,flag:result.findings.some(f=>f.id==='fee')};
}));
for(const [label,check] of [
  ['Pay labels',c=>c.status===c.terms?.status],
  ['Fee checks',c=>c.fee===c.flag]
]){
  const card=document.createElement('div');
  card.textContent=label;
  const count=document.createElement('strong');
  count.textContent=cases.filter(check).length+' / '+cases.length;
  card.append(count);
  byId('scores').append(card);
}
let index=0;
function display(){
  byId('position').textContent='Practice email '+(index+1)+' of '+cases.length;
  byId('case').textContent=cases[(index*37)%cases.length].email;
  byId('answer').textContent='';
  byId('reveal').disabled=false;
}
byId('reveal').onclick=()=>{
  const c=cases[(index*37)%cases.length];
  byId('answer').textContent=termsRow('en',{status:c.status})[0]+
    (c.fee?' · Applicant fee mentioned':' · No fee request in this example')+
    (c.terms?.evidence.length?'\nPay clues — '+c.terms.evidence.join(' · '):'')+
    (c.fee?'\nPause and confirm the fee independently before proceeding.':'\nAsk for written terms before accepting.');
  byId('reveal').disabled=true;
};
// A stride coprime to 100 visits every example before repeating.
byId('next').onclick=()=>{index=(index+1)%cases.length;display();};
display();
