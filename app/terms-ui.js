import {internship} from './internship.js?v=3.1.0';

const labels={
 en:['Internship pay','Paid offer','Unpaid','Conditional pay','Pay unclear','Conflicting terms','Fee or deposit flagged separately','Compare with a careers listing','Paste the same role from the official careers page. This stays on your device.','Listing','Terms differ. Confirm with the employer.','Ask HR for the fixed stipend, payment dates, targets and any required fees in writing. Email claims are unverified.','Try an internship email','Check internship pay'],
 te:['ఇంటర్న్‌షిప్ వేతనం','వేతనం ఉన్నట్లు ఉంది','వేతనం లేదు','షరతులతో వేతనం','వేతనం స్పష్టంగా లేదు','విరుద్ధమైన వివరాలు','ఫీజు లేదా డిపాజిట్ ప్రస్తావన ఉంది','అధికారిక ప్రకటనతో పోల్చండి','కంపెనీ వెబ్‌సైట్‌లోని అదే ప్రకటనను ఇక్కడ పెట్టండి. ఇది మీ పరికరంలోనే ఉంటుంది.','ప్రకటన','వివరాలు వేరుగా ఉన్నాయి. కంపెనీని అడగండి.','నెలకు ఖచ్చితంగా ఎంత ఇస్తారు, ఎప్పుడు ఇస్తారు, టార్గెట్లు, ఫీజులు ఉన్నాయా అని రాతపూర్వకంగా అడగండి. ఈమెయిల్ నిజమో కాదో నిర్ధారించలేదు.','నమూనా ఈమెయిల్','ఇంటర్న్‌షిప్ వేతనం చూడండి'],
 hi:['इंटर्नशिप का भुगतान','वेतन का उल्लेख','अवैतनिक','शर्तों पर भुगतान','भुगतान अस्पष्ट','विरोधी शर्तें','शुल्क या जमा राशि का संकेत','आधिकारिक विज्ञापन से मिलाएँ','कंपनी की वेबसाइट से वही विज्ञापन यहाँ डालें। यह आपके डिवाइस पर रहेगा।','विज्ञापन','अंतर है। कंपनी से पुष्टि करें।','तय राशि, तारीख, लक्ष्य और शुल्क लिखित में पूछें। ईमेल सत्यापित नहीं है।','नमूना ईमेल','इंटर्नशिप का भुगतान जाँचें'],
 ta:['பயிற்சி ஊதியம்','ஊதியம் குறிப்பிடப்பட்டுள்ளது','ஊதியம் இல்லை','நிபந்தனை ஊதியம்','ஊதியம் தெளிவில்லை','முரண்பட்ட தகவல்','கட்டணம் அல்லது வைப்புத்தொகை குறிப்பு','அதிகாரப்பூர்வ அறிவிப்புடன் ஒப்பிடுக','நிறுவனத்தின் அதே அறிவிப்பை ஒட்டவும். இது உங்கள் சாதனத்தில் இருக்கும்.','அறிவிப்பு','வேறுபாடு உள்ளது. நிறுவனத்திடம் கேட்கவும்.','தொகை, தேதி, இலக்கு, கட்டணம் பற்றி எழுத்தில் கேட்கவும். மின்னஞ்சல் சரிபார்க்கப்படவில்லை.','மாதிரி மின்னஞ்சல்','பயிற்சி ஊதியத்தைப் பார்க்கவும்'],
 kn:['ತರಬೇತಿ ಭತ್ಯೆ','ಭತ್ಯೆ ಉಲ್ಲೇಖಿಸಲಾಗಿದೆ','ಭತ್ಯೆ ಇಲ್ಲ','ಷರತ್ತುಗಳಿವೆ','ಭತ್ಯೆ ಸ್ಪಷ್ಟವಿಲ್ಲ','ವಿರುದ್ಧ ಮಾಹಿತಿ','ಶುಲ್ಕ ಅಥವಾ ಠೇವಣಿ ಉಲ್ಲೇಖ','ಅಧಿಕೃತ ಪ್ರಕಟಣೆಯೊಂದಿಗೆ ಹೋಲಿಸಿ','ಕಂಪನಿಯ ಅದೇ ಪ್ರಕಟಣೆಯನ್ನು ಅಂಟಿಸಿ. ಇದು ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ ಇರುತ್ತದೆ.','ಪ್ರಕಟಣೆ','ವ್ಯತ್ಯಾಸವಿದೆ. ಕಂಪನಿಯನ್ನು ಕೇಳಿ.','ಮೊತ್ತ, ದಿನಾಂಕ, ಗುರಿ ಮತ್ತು ಶುಲ್ಕವನ್ನು ಬರವಣಿಗೆಯಲ್ಲಿ ಕೇಳಿ. ಇಮೇಲ್ ಪರಿಶೀಲಿಸಿಲ್ಲ.','ಮಾದರಿ ಇಮೇಲ್','ತರಬೇತಿ ಭತ್ಯೆ ಪರಿಶೀಲಿಸಿ']
};
export const termsCopy=lang=>labels[lang];
const key={paid:1,unpaid:2,conditional:3,unknown:4,conflict:5};
export function termsRow(lang,terms){
  const l=labels[lang];
  return [l[0]+' · '+l[key[terms.status]],l[11]];
}
export function showTerms(add,parent,report,listing,lang){
  const terms=report.internship;
  if (!terms) return;
  const l=labels[lang], box=add(parent,'div','','terms');
  add(box,'small',l[0]);
  add(box,'h3',l[key[terms.status]]);
  for(const fragment of terms.evidence) add(box,'mark',fragment);
  if(report.findings.some(f=>f.id==='fee')) add(box,'strong',l[6],'difference');
  if(listing.trim()){
    const other=internship(listing,true);
    add(box,'p',l[9]+' · '+l[key[other.status]]);
    for(const fragment of other.evidence) add(box,'mark',fragment);
    const normalized=t=>t.amounts.map(x=>x.toLowerCase().replace(/[, ]/g,'').replace(/^(inr|rs\.?)/,'₹')).sort().join('|');
    if(terms.status!==other.status || (terms.amounts.length && other.amounts.length && normalized(terms)!==normalized(other)))
      add(box,'strong',l[10],'difference');
  }
  add(box,'p',l[11]);
}
