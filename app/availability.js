// Only display provider-reported account allowance. It is not a price quote.
export function allowance(usage) {
  const remaining = usage?.allowanceInfo?.remaining;
  if (!Number.isFinite(remaining)) return 'unknown';
  return remaining > 0 ? 'positive' : 'empty';
}

export async function deviceStatus(model) {
  if (!model?.availability || typeof model.create !== 'function') return 'unavailable';
  try {
    const status = await model.availability();
    return ['available','downloadable','downloading','unavailable'].includes(status)
      ? status : 'unknown';
  } catch { return 'unknown'; }
}

const keys = 'local device available downloadable downloading unavailable unknown retry login signed positive empty quotaUnknown cost cloud fallback'.split(' ');
const labels = {
  en: [
    'Local checks · Free','On-device AI','Ready','Download needed','Downloading','Unavailable','Status unknown',
    'Try again','Sign in to Puter','Signed in to Puter','Monthly allowance remaining','Monthly allowance exhausted',
    'Quota unknown','Each request, including a retry, may cost money.','Cloud AI reply',
    'Free option · Use Analyze context in the original tab for on-device AI or local guidance.'
  ],
  te: [
    'స్థానిక తనిఖీలు · ఉచితం','పరికర AI','సిద్ధంగా ఉంది','డౌన్‌లోడ్ అవసరం','డౌన్‌లోడ్ అవుతోంది','అందుబాటులో లేదు','స్థితి తెలియదు',
    'మళ్లీ ప్రయత్నించండి','Puter లో సైన్ ఇన్ చేయండి','Puter లో సైన్ ఇన్ అయ్యారు','నెలవారీ కోటా మిగిలి ఉంది','నెలవారీ కోటా అయిపోయింది',
    'కోటా తెలియదు','మళ్లీ ప్రయత్నించినా ప్రతి అభ్యర్థనకు ఖర్చు కావచ్చు.','క్లౌడ్ AI జవాబు',
    'ఉచితంగా పరికర AI లేదా స్థానిక సూచనల కోసం మొదటి ట్యాబ్‌లో సందర్భాన్ని విశ్లేషించండి.'
  ],
  hi: [
    'स्थानीय जाँच · मुफ़्त','डिवाइस AI','तैयार','डाउनलोड ज़रूरी','डाउनलोड जारी है','उपलब्ध नहीं','स्थिति अज्ञात',
    'फिर कोशिश करें','Puter में साइन इन करें','Puter में साइन इन है','मासिक कोटा बचा है','मासिक कोटा खत्म',
    'कोटा अज्ञात','हर कोशिश पर शुल्क लग सकता है।','क्लाउड AI का उत्तर',
    'मुफ़्त विकल्प · डिवाइस AI या स्थानीय सुझाव के लिए पहले टैब में संदर्भ का विश्लेषण करें।'
  ],
  ta: [
    'உள்ளூர் சோதனை · இலவசம்','சாதன AI','தயார்','பதிவிறக்கம் தேவை','பதிவிறக்குகிறது','கிடைக்கவில்லை','நிலை தெரியவில்லை',
    'மீண்டும் முயலவும்','Puter உள்நுழைவு','Puter உள்நுழைந்துள்ளீர்கள்','மாத ஒதுக்கீடு உள்ளது','மாத ஒதுக்கீடு முடிந்தது',
    'ஒதுக்கீடு தெரியவில்லை','ஒவ்வொரு முயற்சிக்கும் கட்டணம் வரலாம்.','கிளவுட் AI பதில்',
    'இலவசம் · சாதன AI அல்லது உள்ளூர் ஆலோசனைக்கு முதல் தாவலில் சூழலை ஆய்வு செய்யவும்.'
  ],
  kn: [
    'ಸ್ಥಳೀಯ ಪರಿಶೀಲನೆ · ಉಚಿತ','ಸಾಧನ AI','ಸಿದ್ಧ','ಡೌನ್‌ಲೋಡ್ ಅಗತ್ಯ','ಡೌನ್‌ಲೋಡ್ ಆಗುತ್ತಿದೆ','ಲಭ್ಯವಿಲ್ಲ','ಸ್ಥಿತಿ ತಿಳಿದಿಲ್ಲ',
    'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ','Puter ಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ','Puter ಗೆ ಸೈನ್ ಇನ್ ಆಗಿದೆ','ಮಾಸಿಕ ಕೋಟಾ ಉಳಿದಿದೆ','ಮಾಸಿಕ ಕೋಟಾ ಮುಗಿದಿದೆ',
    'ಕೋಟಾ ತಿಳಿದಿಲ್ಲ','ಪ್ರತಿ ಪ್ರಯತ್ನಕ್ಕೂ ಶುಲ್ಕ ಅನ್ವಯಿಸಬಹುದು.','ಕ್ಲೌಡ್ AI ಉತ್ತರ',
    'ಉಚಿತ ಆಯ್ಕೆ · ಸಾಧನ AI ಅಥವಾ ಸ್ಥಳೀಯ ಸಲಹೆಗಾಗಿ ಮೊದಲ ಟ್ಯಾಬ್‌ನಲ್ಲಿ ಸಂದರ್ಭವನ್ನು ವಿಶ್ಲೇಷಿಸಿ.'
  ]
};
export function wording(lang) {
  const advice={en:'Free local guidance',te:'ఉచిత స్థానిక సూచనలు',hi:'मुफ़्त स्थानीय सुझाव',
    ta:'இலவச உள்ளூர் ஆலோசனை',kn:'ಉಚಿತ ಸ್ಥಳೀಯ ಸಲಹೆ'};
  return {...Object.fromEntries(keys.map((key,i)=>[key,labels[lang][i]])),advice:advice[lang]};
}
