// Small nearest-neighbor text model. Only retrieves guidance, never changes severity.
const examples = [
  ['fee','reserve your interview slot with a refundable payment'],
  ['fee','send money to unlock the offer letter'],
  ['fee','pay for laptop courier before joining'],
  ['fee','secure your placement by paying the processing charge'],
  ['fee','ఉద్యోగం కోసం డబ్బులు కట్టాలి'],
  ['fee','नौकरी के लिए पैसे जमा करो'],
  ['secret','read out the verification number sent to your phone'],
  ['secret','give me the code you received on your mobile'],
  ['secret','tell us your one time password'],
  ['secret','మీ ఫోన్ కు వచ్చిన కోడ్ చెప్పండి'],
  ['secret','मोबाइल पर आया कोड बताओ'],
  ['identity','send a picture of your id card on chat'],
  ['identity','send a photo of your bank passbook for verification'],
  ['identity','మీ బ్యాంక్ పాస్ బుక్ ఫోటో పంపండి'],
  ['identity','अपने पहचान पत्र की फोटो भेजें'],
  ['ignore','we never ask for money or payment'],
  ['ignore','you do not need to pay for this interview'],
  ['ignore','never give anyone the code you received'],
  ['ignore','please confirm your interview slot for tomorrow']
];
const words = text => new Set(text.toLowerCase().match(/[\p{L}\p{M}]+/gu)?.filter(x=>x.length>2) || []);
const corpus=examples.map(([label,text])=>[label,words(text)]);
export function contextHint(text) {
  let best=0.53, label=null;
  for (const part of text.split(/[.!?।\n]/u).slice(0,80)) {
    if (/\b(no|never|not|avoid|don't)\b|వద్దు|नहीं|मत /iu.test(part)) continue;
    const query=words(part);
    for (const [name,example] of corpus) {
      const common=[...example].filter(x=>query.has(x)).length;
      const score=common/Math.sqrt(query.size*example.size);
      if (common>=3 && score>best) {best=score;label=name;}
    }
  }
  return label==='ignore'?null:label;
}
