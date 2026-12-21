const keys = 'privacy headline subtitle input clear mask pdf photo local mail sender domain limit run sample dashboard note placeholder empty help PAUSE REVIEW NO_MATCH signals ai download busy error invalid loading unavailable draft match mismatch unknown http userinfo numeric encoded short invalidLink caution'.split(' ');
const data = {
en: [
'Text checked on this device','Check before you reply.','Review a message, offer letter or screenshot for requests worth questioning.',
'Your message','Clear','Mask private details','＋ PDF letter','＋ Screenshot',
'Up to 8 MB · 10 PDF pages. Scanner libraries load from jsDelivr. Check extracted text for mistakes.',
'Compare sender domain','Sender email','Official domain from a trusted source','Compares domain names only. A match does not establish who sent the email.',
'Review message →','Try a sample','Risk overview','Patterns can miss scams. Verify the sender independently.',
'Paste a message, URL or email here…','Ready to review','Your warning signs, matched phrases and next steps will appear here.',
'Pause before replying','Check the details','No patterns found','warning categories',
'Analyze context','↓ PDF report','Reading on this device…','Could not read the file. Check the size, format and connection or paste the text.',
'Check your message, email and domain. Maximum 30,000 characters.','Analyzing…','Local examples and rules · Generative model unavailable.','AI suggestion in English · Verify independently.',
'Domain matches','Different domain','No comparison domain','Unencrypted HTTP','Embedded login','IP address','Internationalized domain','Shortened link','Invalid link','Treat the message as unverified.'],
te: [
'మీ పరికరంలోనే తనిఖీ','బదులిచ్చే ముందు పరిశీలించండి.','మెసేజ్, ఆఫర్ లెటర్ లేదా స్క్రీన్‌షాట్‌లో అనుమానాస్పద అంశాలను గుర్తించండి.',
'మీ సందేశం','తొలగించు','వ్యక్తిగత వివరాలు దాచు','＋ పీడీఎఫ్','＋ స్క్రీన్‌షాట్',
'8 MB వరకు · 10 పేజీలు. స్కానర్ ఫైళ్లు jsDelivr నుంచి వస్తాయి. చదివిన టెక్స్ట్ సరిచూడండి.',
'ఈమెయిల్ డొమైన్ పోల్చండి','పంపినవారి ఈమెయిల్','నమ్మదగిన అధికారిక డొమైన్','డొమైన్ సరిపోలినా పంపినవారి గుర్తింపు నిర్ధారణ కాదు.',
'సందేశం తనిఖీ చేయి →','ఉదాహరణ','ప్రమాద సూచనలు','అన్ని మోసాలనూ గుర్తించలేం. పంపినవారి వివరాలు వేరే మార్గంలో నిర్ధారించుకోండి.',
'మెసేజ్, లింక్ లేదా ఈమెయిల్ ఇక్కడ పెట్టండి…','తనిఖీకి సిద్ధం','గుర్తించిన పదాలు, హెచ్చరికలు, సూచనలు ఇక్కడ కనిపిస్తాయి.',
'బదులిచ్చే ముందు ఆగండి','వివరాలు పరిశీలించండి','సూచనలు కనిపించలేదు','హెచ్చరికల రకాలు',
'సందర్భం విశ్లేషించు','↓ పీడీఎఫ్ నివేదిక','ఫైల్ చదువుతున్నాం…','ఫైల్ చదవలేకపోయాం. పరిమాణం, ఫార్మాట్, ఇంటర్నెట్ తనిఖీ చేయండి.',
'సందేశం, ఈమెయిల్, డొమైన్ సరిచూడండి. గరిష్ఠంగా 30,000 అక్షరాలు.','విశ్లేషిస్తున్నాం…','స్థానిక ఉదాహరణలు, నియమాల ఆధారంగా సూచనలు.','ఆంగ్లంలో AI సూచన · విడిగా నిర్ధారించుకోండి.',
'డొమైన్ సరిపోయింది','డొమైన్ వేరు','పోల్చడానికి డొమైన్ లేదు','రక్షణ లేని HTTP','లాగిన్ వివరాలు ఉన్నాయి','ఐపీ చిరునామా','అంతర్జాతీయ డొమైన్','చిన్న లింక్','లింక్ సరిగ్గా లేదు','సందేశం నిజమని ఇంకా నిర్ధారణ కాలేదు.'],
hi: [
'इसी डिवाइस पर जाँच','जवाब देने से पहले जाँचें।','मैसेज, ऑफर लेटर या स्क्रीनशॉट में संदिग्ध अनुरोध पहचानें।',
'आपका संदेश','हटाएँ','निजी जानकारी छिपाएँ','＋ पीडीएफ','＋ स्क्रीनशॉट',
'8 MB तक · 10 पन्ने। स्कैनर फ़ाइलें jsDelivr से आती हैं। निकाला गया टेक्स्ट जाँचें।',
'ईमेल डोमेन मिलाएँ','भेजने वाले का ईमेल','विश्वसनीय स्रोत से आधिकारिक डोमेन','डोमेन का मेल प्रेषक की पहचान साबित नहीं करता।',
'संदेश जाँचें →','उदाहरण','जोखिम संकेत','कुछ धोखे छूट सकते हैं। प्रेषक की अलग से पुष्टि करें।',
'संदेश, लिंक या ईमेल यहाँ पेस्ट करें…','जाँच के लिए तैयार','मिले हुए वाक्यांश, चेतावनियाँ और सुझाव यहाँ दिखेंगे।',
'जवाब देने से पहले रुकें','विवरण जाँचें','कोई संकेत नहीं मिला','चेतावनी श्रेणियाँ',
'संदर्भ समझें','↓ पीडीएफ रिपोर्ट','फ़ाइल पढ़ रहे हैं…','फ़ाइल नहीं पढ़ सके। आकार, प्रारूप और कनेक्शन जाँचें।',
'संदेश, ईमेल और डोमेन जाँचें। अधिकतम 30,000 अक्षर।','विश्लेषण जारी है…','स्थानीय उदाहरणों और नियमों पर आधारित सुझाव।','अंग्रेज़ी में AI सुझाव · अलग से पुष्टि करें।',
'डोमेन मिला','डोमेन अलग है','तुलना के लिए डोमेन नहीं है','असुरक्षित HTTP','लॉगिन विवरण शामिल','आईपी पता','अंतरराष्ट्रीय डोमेन','छोटा लिंक','अमान्य लिंक','संदेश की पुष्टि अभी बाकी है।']
};
export const strings = Object.fromEntries(Object.entries(data).map(([k,v])=>{
  if(v.length!==keys.length) throw Error(k+' '+v.length+' / '+keys.length);
  return [k,Object.fromEntries(keys.map((key,i)=>[key,v[i]]))];
}));
export const advice = {
  te:{
    fee:['డబ్బు అడిగారు','చెల్లించే ముందు సంస్థ నియామక విధానాన్ని విడిగా తెలుసుకోండి.'],
    secret:['రహస్య కోడ్ అడిగారు','ఓటీపీ, పిన్ ఎవరితోనూ పంచుకోవద్దు.'],
    identity:['గుర్తింపు పత్రాలు','అధికారిక పోర్టల్‌లో మాత్రమే అవసరమైన పత్రాలు ఇవ్వండి.'],
    promise:['ఉద్యోగ హామీ','సంస్థ వెబ్‌సైట్‌లో ఖాళీ, ఇంటర్వ్యూ వివరాలు చూడండి.'],
    pressure:['తొందర పెడుతున్నారు','గడువు ఉన్నా ముందుగా వివరాలు నిర్ధారించుకోండి.'],
    channel:['చాట్ ద్వారా మాత్రమే','సంస్థ అధికారిక నంబరుకు కాల్ చేయండి.'],
    link:['లింక్ పరిశీలించండి','తెరవడానికి ముందు చిరునామా విడిగా సరిచూడండి.'],
    sender:['ఈమెయిల్ డొమైన్ వేరు','సంస్థ అధికారిక డొమైన్‌తో పోల్చండి.']
  },
  hi:{
    fee:['भुगतान का अनुरोध','भुगतान से पहले कंपनी की भर्ती नीति जाँचें।'],
    secret:['गोपनीय कोड माँगा','ओटीपी और पिन किसी को न दें।'],
    identity:['पहचान पत्र','सिर्फ सत्यापित पोर्टल पर दस्तावेज़ दें।'],
    promise:['पक्की नौकरी का वादा','कंपनी की वेबसाइट पर भर्ती की प्रक्रिया जाँचें।'],
    pressure:['जल्दबाज़ी का दबाव','पहले सभी विवरणों की पुष्टि करें।'],
    channel:['सिर्फ चैट पर संपर्क','कंपनी की आधिकारिक वेबसाइट से संपर्क खोजें।'],
    link:['लिंक की जाँच करें','खोलने से पहले पता अलग से जाँचें।'],
    sender:['ईमेल डोमेन अलग है','कंपनी के आधिकारिक डोमेन से तुलना करें।']
  }
};
