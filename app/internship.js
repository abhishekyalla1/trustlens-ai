// Local, English-first extraction. Evidence is a matched fragment, never a whole email.
const topic = /\b(?:interns?|internships?|interning|stipends?)\b|ఇంటర్న్|స్టైపెండ్|इंटर्न|स्टाइपेंड|பயிற்சித்தொகை|இன்டர்ன்|ಇಂಟರ್ನ್|ಸ್ಟೈಪೆಂಡ್/iu;
const unpaid = /\b(?:unpaid|un-paid|non[- ]paid|no remuneration|non[- ]stipendiary|without (?:a )?(?:stipend|pay|compensation|remuneration)|no (?:monthly )?(?:stipend|pay|compensation|remuneration)|not (?:a )?paid|stipend\s*(?:is|:|-)?\s*(?:nil|none|not (?:provided|offered|available|paid|applicable)|(?:₹|inr|rs\.?)?\s*0+(?![\d,])))\b|(?:stipend|స్టైపెండ్)\s*(?:ledu|ledhu|లేదు)|స్టైపెండ్ ఇవ్వరు|बिना स्टाइपेंड|स्टाइपेंड नहीं|ஊதியம் இல்லை|ಸ್ಟೈಪೆಂಡ್ ಇಲ್ಲ/giu;
const pay = /\b(?:paid (?:summer |remote |full[- ]time |part[- ]time )?internships?|internship (?:is|will be) paid|(?:fixed|monthly|weekly|guaranteed) stipend(?! (?:details|information|to be|TBD|negotiable|discussed|is not))|stipend (?:is (?:provided|offered|paid)|will be (?:paid|provided|offered))|interns (?:are paid|will receive a stipend)|with (?:a )?stipend|stipend (?:istaru|istharu|undhi|undi))\b|స్టైపెండ్ (?:ఇస్తారు|ఉంది)|स्टाइपेंड मिलेगा|ஊதியம் உண்டு|ಸ್ಟೈಪೆಂಡ್ ಇದೆ/giu;
const uncertain = /\b(?:up to|upto|performance dependent|incentive[- ]based|sales[- ]based|depends on|variable|may|might|could|depending on|based on|performance[- ](?:based|linked)|subject to|targets?|commission[- ]only|incentives? only|if selected|not guaranteed|eligible for|on successful completion|after probation|after training)\b/iu;
const money = /(?:(?:₹|\b(?:INR|Rs\.?|USD)|\$)|(?<=stipend )|(?<=stipend: ))\s*\d[\d,]{0,8}(?:\.\d{1,2})?k?(?!\d)(?:\s*(?:-|–|to)\s*(?:₹|INR|Rs\.?|\$)?\s*\d[\d,]{0,8}k?)?(?:\s*(?:\/|per |a |each )\s*(?:month|mo|week|day|hour|year)\b|\s+monthly\b)?/giu;
const compensation = /\b(?:stipend|we (?:will )?pay|interns? (?:earn|receive|will receive)|we (?:will )?pay you|you (?:(?:will|could|may|can) )?(?:earn|receive)|salary|compensation|monthly pay)\b|స్టైపెండ్|स्टाइपेंड|பயிற்சித்தொகை|ಸ್ಟೈಪೆಂಡ್/iu;
const expense = /\b(?:fees?|deposit|charges?|cost|reimbursements?|travel|expenses?|bonus|ppo|full[- ]time offer|pay us|you pay)\b|ఫీజు|शुल्क/iu;

export function internship(text, force=false) {
  if (!force && !topic.test(text)) return null;
  const evidence = new Set(), amounts = new Set();
  let positive=false, negative=false, conditional=false, ambiguous=false;
  function record(phrase) {
    if (evidence.size < 6) evidence.add(phrase.trim());
  }
  const lines=text.normalize('NFKC').replace(/\r/g,'').replace(/(stipend\s*[:=-]?)\n(?=\s*(?:₹|INR|Rs|\$))/gi,'$1 ')
    .split(/(?<!\bRs)\.(?=\s|$)|[\n;!।]|(?<=\?)/iu);
  for (const line of lines) {
    if (!line.trim()) continue;
    if (/\?|\b(?:whether|is this (?:a )?paid|not unpaid|unpaid leave|unpaid time off|unpaid or paid|paid or unpaid|paid and unpaid|no (?:fixed|guaranteed|base) stipend|no stipend (?:information|details)|stipend (?:is )?not specified|stipend (?:is )?(?:tbd|to be decided|not disclosed|not mentioned))\b/i.test(line)) {
      if (topic.test(line) || /\b(?:unpaid|paid)\b/i.test(line)) ambiguous=true;
      continue;
    }
    const rest=line.replace(/\b(?:no pay required|no pay to join|paid leave|paid holidays?)\b/ig,' ').replace(unpaid, hit=>{negative=true;record(hit);return ' ';});
    let offer=false;
    for (const match of rest.matchAll(pay)) {
      if (/\b(?:not|never|no)\s+(?:a |an )?$/i.test(rest.slice(0,match.index))) continue;
      offer=true;record(match[0]);
    }
    for (const m of rest.matchAll(money)) {
      if (/^\s*\d/.test(m[0]) && !/^\s*\d[\d,]{2,}/.test(m[0])) continue;
      const before=rest.slice(Math.max(0,m.index-65),m.index);
      const after=rest.slice(m.index+m[0].length,m.index+m[0].length+36);
      const left=before.split(/\b(?:and|but|plus)\b|,/i).pop();
      const right=after.split(/\b(?:and|but|plus)\b|,/i)[0];
      if (/\b(?:no|not|never|without)\s+(?:a )?(?:monthly )?stipend\s*[:=-]?\s*$/i.test(left)) continue;
      if (expense.test(left) || (/\b(?:pay|send|transfer)\s*$/i.test(left) && !/\bwe (?:will )?pay\s*$/i.test(left)) || /^\s*(?:as (?:a )?)?(?:fee|deposit|registration|training|security|application|charge|for joining|to join)/i.test(right)) continue;
      if (!compensation.test(left) && !/^\s*(?:as (?:a )?)?(?:monthly )?(?:stipend|salary|స్టైపెండ్|स्टाइपेंड)/iu.test(right)) continue;
      if (/^(?:₹|INR|Rs\.?|USD|\$)\s*0+(?:\.00)?(?:\s|$|\/)/i.test(m[0])) { negative=true;record(m[0].replace(/,$/,''));continue; }
      if (/^\s*(?:₹|INR|Rs\.?|USD|\$)?\s*\d{9,}/i.test(m[0])) continue;
      if (amounts.size<3) amounts.add(m[0].trim().replace(/,$/,''));
      offer=true;record(m[0].replace(/,$/,''));
    }
    const condition=rest.replace(/\bMay (?=\d|[A-Z])/g,'').match(uncertain);
    if (condition && (offer || compensation.test(rest) || /commission.only|incentives? only/i.test(rest))) {
      conditional=true;record(condition[0]);
    }
    positive ||= offer;
  }
  const status=(negative && (positive || conditional)) || amounts.size>1 ? 'conflict'
    : ambiguous ? 'unknown' : conditional ? 'conditional' : negative ? 'unpaid'
    : positive ? 'paid' : 'unknown';
  return {status,evidence:[...evidence],amounts:[...amounts]};
}
