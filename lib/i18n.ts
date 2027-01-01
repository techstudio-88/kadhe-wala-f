/** Indian-language UI strings for Khanak. `en` is the master dictionary;
 *  other languages cover the core chrome (header, categories, heroes, cart,
 *  auth) and fall back to English for anything untranslated — the same
 *  mixed-language pattern real Indian commerce apps use. */
export const LANGS = [
  { id: 'en', label: 'English', native: 'English' },
  { id: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { id: 'hinglish', label: 'Hinglish', native: 'Hinglish' },
  { id: 'mr', label: 'Marathi', native: 'मराठी' },
  { id: 'bn', label: 'Bengali', native: 'বাংলা' },
  { id: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { id: 'te', label: 'Telugu', native: 'తెలుగు' },
  { id: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
  { id: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
  { id: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { id: 'ml', label: 'Malayalam', native: 'മലയാളം' },
] as const;
export type LangId = (typeof LANGS)[number]['id'];

export type Key =
  | 'tagline' | 'deliverIn' | 'searchPh' | 'account' | 'cart' | 'boutique' | 'language' | 'logout'
  | 'cat_all' | 'cat_bridal' | 'cat_kade' | 'cat_kangan' | 'cat_glass' | 'cat_custom' | 'cat_velvet' | 'cat_daily' | 'cat_festive' | 'cat_gifting'
  | 'cat_oxidised' | 'cat_pearl' | 'cat_kids'
  | 'hero1t' | 'hero1s' | 'hero1c' | 'hero2t' | 'hero2s' | 'hero2c' | 'hero3t' | 'hero3s' | 'hero3c'
  | 'modeInstant' | 'modeCustom' | 'modeBoutique' | 'bestselling' | 'add' | 'added' | 'personaliseBox'
  | 'viewCart' | 'items' | 'freeDelivery' | 'offersForYou' | 'apply' | 'subtotal' | 'toPay' | 'placeOrder'
  | 'yourCart' | 'checkoutDetails' | 'orderPlaced' | 'trackOrder' | 'continueShopping' | 'genderNone'
  | 'loginTitle' | 'loginSub' | 'signupTitle' | 'signupSub' | 'fName' | 'fEmail' | 'fPassword' | 'phoneOptional'
  | 'loginBtn' | 'signupBtn' | 'guest' | 'useMyLocation' | 'locating' | 'locationFound' | 'deliveryHubLive'
  | 'welcome' | 'nameSaveBtn';

const EN: Record<Key, string> = {
  tagline: 'Kade · Kangan · Chudi — delivered across India',
  deliverIn: 'Deliver in', searchPh: 'Search "red chudi", "bridal kada", "velvet box"…',
  account: 'Account', cart: 'Cart', boutique: 'Boutique B2B', language: 'Language', logout: 'Log out',
  cat_all: 'All', cat_bridal: 'Bridal Sets', cat_kade: 'Kade', cat_kangan: 'Kangan', cat_glass: 'Glass Bangles',
  cat_custom: 'Lehenga-Match Custom', cat_velvet: 'Velvet Boxes', cat_daily: 'Daily Wear', cat_festive: 'Festive Combos', cat_gifting: 'Gifting', cat_oxidised: 'Oxidised Silver', cat_pearl: 'Moti Pearl', cat_kids: 'Kids Bangles',
  hero1t: 'Lehenga Shade Match', hero1s: 'Upload your outfit photo. Exact-shade kade, kangan & chudi from the karkhana in 24–48H.', hero1c: 'Match my lehenga',
  hero2t: 'Firozabad Karkhana Direct', hero2s: 'Packed at source and shipped within 24 hrs. No middlemen, honest MRP strike-offs.', hero2c: 'Shop ready sets',
  hero3t: 'Velvet Box + Engraving', hero3s: 'Bride name & wedding date in gold foil on a luxury velvet box. From ₹299.', hero3c: 'Personalise a box',
  modeInstant: 'Standard · 2-4 days', modeCustom: 'Lehenga-Match Custom', modeBoutique: 'Boutique B2B',
  bestselling: 'Bestselling this week', add: 'ADD', added: 'ADDED ✓', personaliseBox: 'Personalise velvet box',
  viewCart: 'View cart', items: 'items', freeDelivery: 'FREE delivery', offersForYou: 'Offers for you',
  apply: 'Apply', subtotal: 'Subtotal', toPay: 'To pay', placeOrder: 'Place order',
  yourCart: 'Your cart', checkoutDetails: 'Delivery details', orderPlaced: 'Order placed!', trackOrder: 'Track my order live',
  continueShopping: 'Continue shopping', genderNone: '',
  loginTitle: 'Welcome back', loginSub: 'Login to track orders, saved sizes & your bridal wishlist.',
  signupTitle: 'Create your account', signupSub: 'One account for instant sets, shade-matches & boutique samples.',
  fName: 'Full name', fEmail: 'Email address', fPassword: 'Password', phoneOptional: 'Mobile (optional)',
  loginBtn: 'Login', signupBtn: 'Create account', guest: 'Continue as guest',
  useMyLocation: 'Use my current location', locating: 'Locating you…', locationFound: 'Location set from GPS',
  deliveryHubLive: 'is packing now', welcome: 'Namaste', nameSaveBtn: 'Save',
};

const HI: Record<Key, string> = {
  ...EN,
  tagline: 'कड़ा · कंगन · चुड़ी — पूरे भारत में डिलीवरी',
  deliverIn: 'डिलीवरी', searchPh: '"लाल चुड़ी", "ब्राइडल कड़ा", "वेलवेट बॉक्स" खोजें…',
  account: 'खाता', cart: 'कार्ट', boutique: 'बुटीक B2B', language: 'भाषा', logout: 'लॉग आउट',
  cat_all: 'सभी', cat_bridal: 'ब्राइडल सेट', cat_kade: 'कड़े', cat_kangan: 'कंगन', cat_glass: 'काँच की चूड़ियाँ',
  cat_custom: 'लहंगा-मैच कस्टम', cat_velvet: 'वेलवेट बॉक्स', cat_daily: 'रोज़ाना', cat_festive: 'त्योहारी कॉम्बो', cat_gifting: 'गिफ्टिंग', cat_oxidised: 'ऑक्सीडाइज़्ड सिल्वर', cat_pearl: 'मोती पर्ल', cat_kids: 'बच्चों की चूड़ियाँ',
  hero1t: 'लहंगा शेड मैच', hero1s: 'अपने आउटफिट की फोटो अपलोड करें। कारखाने से ठीक उसी शेड के कड़े-कंगन 24–48 घंटे में।', hero1c: 'मेरा लहंगा मैच करो',
  hero2t: 'फ़िरोज़ाबाद कारखाना डायरेक्ट', hero2s: 'भट्टी से हब तक घंटों में। कोई बिचौलिए नहीं, सही MRP छूट।', hero2c: 'इंस्टेंट सेट ख़रीदें',
  hero3t: 'वेलवेट बॉक्स + नाम खुदाई', hero3s: 'लग्ज़री वेलवेट बॉक्स पर सोने के अक्षरों में दुल्हन का नाम और शादी की तारीख़। ₹299 से शुरू।', hero3c: 'बॉक्स पर्सनलाइज़ करें',
  modeInstant: 'स्टैंडर्ड · 2-4 दिन', modeCustom: 'लहंगा-मैच कस्टम', modeBoutique: 'बुटीक B2B',
  bestselling: 'इस हफ़्ते के बेस्टसेलर', add: 'जोड़ें', added: 'जुड़ गया ✓', personaliseBox: 'वेलवेट बॉक्स पर्सनलाइज़ करें',
  viewCart: 'कार्ट देखें', items: 'आइटम', freeDelivery: 'मुफ़्त डिलीवरी', offersForYou: 'आपके लिए ऑफ़र',
  apply: 'लगाएँ', subtotal: 'उप-कुल', toPay: 'भुगतान योग्य', placeOrder: 'ऑर्डर करें',
  yourCart: 'आपका कार्ट', checkoutDetails: 'डिलीवरी विवरण', orderPlaced: 'ऑर्डर हो गया!', trackOrder: 'मेरा ऑर्डर ट्रैक करें',
  continueShopping: 'ख़रीदारी जारी रखें',
  loginTitle: 'वापस स्वागत है', loginSub: 'ऑर्डर ट्रैक करने, साइज़ सेव करने और विशलिस्ट के लिए लॉगिन करें।',
  signupTitle: 'अपना खाता बनाएँ', signupSub: 'इंस्टेंट सेट, शेड-मैच और बुटीक सैंपल के लिए एक ही खाता।',
  fName: 'पूरा नाम', fEmail: 'ईमेल पता', fPassword: 'पासवर्ड', phoneOptional: 'मोबाइल (वैकल्पिक)',
  loginBtn: 'लॉगिन', signupBtn: 'खाता बनाएँ', guest: 'मेहमान की तरह जारी रखें',
  useMyLocation: 'मेरी मौजूदा लोकेशन इस्तेमाल करें', locating: 'आपको खोज रहे हैं…', locationFound: 'GPS से लोकेशन सेट',
  deliveryHubLive: 'अभी पैक कर रहा है', welcome: 'नमस्ते',
};

const HINGLISH: Record<Key, string> = {
  ...EN,
  tagline: 'Kade · Kangan · Chudi — poore Bharat mein delivery',
  deliverIn: 'Deliver in', searchPh: '"red chudi", "bridal kada", "velvet box" search karo…',
  account: 'Account', cart: 'Cart', boutique: 'Boutique B2B', language: 'Bhaasha', logout: 'Logout karo',
  cat_all: 'Sabhi', cat_bridal: 'Bridal Sets', cat_kade: 'Kade', cat_kangan: 'Kangan', cat_glass: 'Glass Bangles',
  cat_custom: 'Lehenga-Match Custom', cat_velvet: 'Velvet Boxes', cat_daily: 'Daily Wear', cat_festive: 'Festive Combos', cat_gifting: 'Gifting', cat_oxidised: 'Oxidised Silver', cat_pearl: 'Moti Pearl', cat_kids: 'Kids Bangles',
  hero1t: 'Lehenga Shade Match', hero1s: 'Apne outfit ki photo upload karo. Bilkul wahi shade ke kade-kangan karkhana se 24–48H mein.', hero1c: 'Mera lehenga match karo',
  hero2t: 'Firozabad Karkhana Direct', hero2s: 'Bhatti se hub tak ghanto mein. Koi middleman nahi, sahi MRP discount.', hero2c: 'Instant sets kharido',
  hero3t: 'Velvet Box + Engraving', hero3s: 'Luxury velvet box par sone ke aksharon mein bride ka naam aur shaadi ki date. ₹299 se shuru.', hero3c: 'Box personalise karo',
  modeInstant: 'Standard · 2-4 din', modeCustom: 'Lehenga-Match Custom', modeBoutique: 'Boutique B2B',
  bestselling: 'Is hafte ke bestsellers', add: 'ADD KARO', added: 'ADD HO GAYA ✓', personaliseBox: 'Velvet box personalise karo',
  viewCart: 'Cart dekho', items: 'items', freeDelivery: 'FREE delivery', offersForYou: 'Tumhare liye offers',
  apply: 'Lagao', subtotal: 'Subtotal', toPay: 'Total pay', placeOrder: 'Order karo',
  yourCart: 'Tumhara cart', checkoutDetails: 'Delivery details', orderPlaced: 'Order ho gaya!', trackOrder: 'Order track karo',
  continueShopping: 'Shopping jaari rakho',
  loginTitle: 'Welcome back!', loginSub: 'Orders track karne, sizes save karne aur wishlist ke liye login karo.',
  signupTitle: 'Apna account banao', signupSub: 'Instant sets, shade-match aur boutique samples — ek hi account.',
  fName: 'Poora naam', fEmail: 'Email address', fPassword: 'Password', phoneOptional: 'Mobile (optional)',
  loginBtn: 'Login karo', signupBtn: 'Account banao', guest: 'Guest ki tarah aage badho',
  useMyLocation: 'Meri current location use karo', locating: 'Tumhe dhundh rahe hain…', locationFound: 'GPS se location set ho gayi',
  deliveryHubLive: 'abhi packing kar raha hai', welcome: 'Namaste',
};

const MR: Partial<Record<Key, string>> = {
  tagline: 'कडा · कंगन · बांगड्या — मिनिटांत डिलिव्हरी', deliverIn: 'डिलिव्हरी', searchPh: '"लाल बांगड्या", "ब्रायडल कडा" शोधा…',
  account: 'खाते', cart: 'कार्ट', boutique: 'बुटीक B2B', language: 'भाषा', logout: 'बाहेर पडा',
  cat_all: 'सर्व', cat_bridal: 'ब्रायडल सेट', cat_kade: 'कडे', cat_kangan: 'कंगण', cat_glass: 'काचेच्या बांगड्या',
  cat_custom: 'लेहंगा-मॅच कस्टम', cat_velvet: 'व्हेल्वेट बॉक्स', cat_daily: 'दैनंदिन', cat_festive: 'सणांचे कॉम्बो', cat_gifting: 'गिफ्टिंग', cat_oxidised: 'Oxidised Silver', cat_pearl: 'Moti Pearl', cat_kids: 'Kids Bangles',
  hero1t: 'लेहंगा शेड मॅच', hero1c: 'माझा लेहंगा मॅच करा', hero2t: 'फिरोजाबाद कारखाना डायरेक्ट', hero2c: 'इंस्टंट सेट घ्या',
  hero3t: 'व्हेल्वेट बॉक्स + नाव कोरीव', hero3c: 'बॉक्स पर्सनलाइझ करा',
  modeInstant: 'स्टँडर्ड · २-४ दिवस', modeCustom: 'लेहंगा-मॅच कस्टम', modeBoutique: 'बुटीक B2B',
  bestselling: 'या आठवड्याचे बेस्टसेलर', add: 'जोडा', added: 'जोडले ✓', personaliseBox: 'व्हेल्वेट बॉक्स पर्सनलाइझ करा',
  viewCart: 'कार्ट पहा', items: 'आयटम', freeDelivery: 'मोफत डिलिव्हरी', offersForYou: 'तुमच्यासाठी ऑफर्स',
  yourCart: 'तुमचा कार्ट', placeOrder: 'ऑर्डर करा', orderPlaced: 'ऑर्डर झाला!', trackOrder: 'ऑर्डर ट्रॅक करा',
  loginTitle: 'परत स्वागत आहे', signupTitle: 'तुमचे खाते तयार करा', loginBtn: 'लॉगिन', signupBtn: 'खाते तयार करा', guest: 'अतिथी म्हणून पुढे जा',
  fName: 'पूर्ण नाव', fEmail: 'ईमेल पत्ता', fPassword: 'पासवर्ड', useMyLocation: 'माझे सध्याचे ठिकाण वापरा', welcome: 'नमस्कार',
};

const BN: Partial<Record<Key, string>> = {
  tagline: 'কড়া · কঙ্গন · চুড়ি — মিনিটে ডেলিভারি', deliverIn: 'ডেলিভারি', searchPh: '"লাল চুড়ি", "ব্রাইডাল কড়া" খুঁজুন…',
  account: 'অ্যাকাউন্ট', cart: 'কার্ট', boutique: 'বুটিক B2B', language: 'ভাষা', logout: 'লগ আউট',
  cat_all: 'সব', cat_bridal: 'ব্রাইডাল সেট', cat_kade: 'কড়া', cat_kangan: 'কঙ্গন', cat_glass: 'কাঁচের চুড়ি',
  cat_custom: 'লেহেঙ্গা-ম্যাচ কাস্টম', cat_velvet: 'ভেলভেট বক্স', cat_daily: 'দৈনন্দিন', cat_festive: 'উৎসবের কম্বো', cat_gifting: 'গিফটিং', cat_oxidised: 'Oxidised Silver', cat_pearl: 'Moti Pearl', cat_kids: 'Kids Bangles',
  hero1t: 'লেহেঙ্গা শেড ম্যাচ', hero1c: 'আমার লেহেঙ্গা ম্যাচ করুন', hero2t: 'ফিরোজাবাদ কারখানা ডাইরেক্ট', hero3t: 'ভেলভেট বক্স + নাম খোদাই',
  bestselling: 'এই সপ্তাহের বেস্টসেলার', add: 'যোগ করুন', added: 'যোগ হয়েছে ✓', personaliseBox: 'ভেলভেট বক্স পার্সোনালাইজ করুন',
  viewCart: 'কার্ট দেখুন', freeDelivery: 'ফ্রি ডেলিভারি', offersForYou: 'আপনার জন্য অফার', yourCart: 'আপনার কার্ট',
  placeOrder: 'অর্ডার করুন', orderPlaced: 'অর্ডার হয়েছে!', trackOrder: 'অর্ডার ট্র্যাক করুন',
  loginTitle: 'স্বাগতম ফিরে এসেছেন', signupTitle: 'আপনার অ্যাকাউন্ট তৈরি করুন', loginBtn: 'লগইন', signupBtn: 'অ্যাকাউন্ট তৈরি করুন', guest: 'গেস্ট হিসেবে এগিয়ে যান',
  fName: 'পুরো নাম', fEmail: 'ইমেল ঠিকানা', fPassword: 'পাসওয়ার্ড', useMyLocation: 'আমার বর্তমান অবস্থান ব্যবহার করুন', welcome: 'নমস্কার',
};

const TA: Partial<Record<Key, string>> = {
  tagline: 'கடா · கங்கன் · வளையல் — நிமிடங்களில் டெலிவரி', deliverIn: 'டெலிவரி', searchPh: '"சிவப்பு வளையல்", "பிரைடல் கடா" தேடுங்கள்…',
  account: 'கணக்கு', cart: 'கார்ட்', boutique: 'பூட்டீக் B2B', language: 'மொழி', logout: 'வெளியேறு',
  cat_all: 'அனைத்தும்', cat_bridal: 'பிரைடல் செட்', cat_kade: 'கடா', cat_kangan: 'கங்கன்', cat_glass: 'கண்ணாடி வளையல்',
  cat_custom: 'லெஹங்கா-மேட்ச் கஸ்டம்', cat_velvet: 'வெல்வெட் பெட்டி', cat_daily: 'தினசரி', cat_festive: 'பண்டிகை காம்போ', cat_gifting: 'பரிசு', cat_oxidised: 'Oxidised Silver', cat_pearl: 'Moti Pearl', cat_kids: 'Kids Bangles',
  hero1t: 'லெஹங்கா ஷேட் மேட்ச்', hero1c: 'என் லெஹங்காவை மேட்ச் செய்', hero2t: 'ஃபிரோசாபாத் கார்கானா நேரடி', hero3t: 'வெல்வெட் பெட்டி + பெயர் பொறிப்பு',
  bestselling: 'இந்த வார பெஸ்ட்செல்லர்கள்', add: 'சேர்', added: 'சேர்க்கப்பட்டது ✓', personaliseBox: 'வெல்வெட் பெட்டியை தனிப்பயனாக்கு',
  viewCart: 'கார்டைப் பார்', freeDelivery: 'இலவச டெலிவரி', offersForYou: 'உங்களுக்கான சலுகைகள்', yourCart: 'உங்கள் கார்ட்',
  placeOrder: 'ஆர்டர் செய்', orderPlaced: 'ஆர்டர் செய்யப்பட்டது!', trackOrder: 'ஆர்டரை கண்காணி',
  loginTitle: 'மீண்டும் வருக', signupTitle: 'உங்கள் கணக்கை உருவாக்குங்கள்', loginBtn: 'உள்நுழை', signupBtn: 'கணக்கை உருவாக்கு', guest: 'விருந்தினராக தொடர்',
  fName: 'முழுப் பெயர்', fEmail: 'மின்னஞ்சல் முகவரி', fPassword: 'கடவுச்சொல்', useMyLocation: 'என் தற்போதைய இருப்பிடத்தைப் பயன்படுத்து', welcome: 'வணக்கம்',
};

const TE: Partial<Record<Key, string>> = {
  tagline: 'కడా · కంగన్ · గాజులు — నిమిషాల్లో డెలివరీ', deliverIn: 'డెలివరీ', searchPh: '"ఎర్ర గాజులు", "బ్రైడల్ కడా" వెతకండి…',
  account: 'ఖాతా', cart: 'కార్ట్', boutique: 'బూటిక్ B2B', language: 'భాష', logout: 'లాగ్ అవుట్',
  cat_all: 'అన్నీ', cat_bridal: 'బ్రైడల్ సెట్', cat_kade: 'కడా', cat_kangan: 'కంగన్', cat_glass: 'గాజు గాజులు',
  cat_custom: 'లెహంగా-మ్యాచ్ కస్టమ్', cat_velvet: 'వెల్వెట్ బాక్స్', cat_daily: 'రోజువారీ', cat_festive: 'పండుగ కాంబో', cat_gifting: 'గిఫ్టింగ్', cat_oxidised: 'Oxidised Silver', cat_pearl: 'Moti Pearl', cat_kids: 'Kids Bangles',
  hero1t: 'లెహంగా షేడ్ మ్యాచ్', hero1c: 'నా లెహంగా మ్యాచ్ చెయ్యండి', hero2t: 'ఫిరోజాబాద్ కార్ఖానా డైరెక్ట్', hero3t: 'వెల్వెట్ బాక్స్ + పేరు చెక్కడం',
  bestselling: 'ఈ వారం బెస్ట్‌సెల్లర్లు', add: 'జోడించండి', added: 'జోడించారు ✓', personaliseBox: 'వెల్వెట్ బాక్స్ పర్సనలైజ్ చేయండి',
  viewCart: 'కార్ట్ చూడండి', freeDelivery: 'ఉచిత డెలివరీ', offersForYou: 'మీ కోసం ఆఫర్లు', yourCart: 'మీ కార్ట్',
  placeOrder: 'ఆర్డర్ చేయండి', orderPlaced: 'ఆర్డర్ అయింది!', trackOrder: 'ఆర్డర్ ట్రాక్ చేయండి',
  loginTitle: 'తిరిగి స్వాగతం', signupTitle: 'మీ ఖాతాను సృష్టించండి', loginBtn: 'లాగిన్', signupBtn: 'ఖాతా సృష్టించండి', guest: 'అతిథిగా కొనసాగండి',
  fName: 'పూర్తి పేరు', fEmail: 'ఇమెయిల్ చిరునామా', fPassword: 'పాస్‌వర్డ్', useMyLocation: 'నా ప్రస్తుత స్థానాన్ని వాడండి', welcome: 'నమస్కారం',
};

const GU: Partial<Record<Key, string>> = {
  tagline: 'કડા · કંગન · બંગડી — મિનિટોમાં ડિલિવરી', deliverIn: 'ડિલિવરી', searchPh: '"લાલ બંગડી", "બ્રાઈડલ કડા" શોધો…',
  account: 'એકાઉન્ટ', cart: 'કાર્ટ', boutique: 'બુટિક B2B', language: 'ભાષા', logout: 'લૉગ આઉટ',
  cat_all: 'બધું', cat_bridal: 'બ્રાઈડલ સેટ', cat_kade: 'કડા', cat_kangan: 'કંગન', cat_glass: 'કાચની બંગડીઓ',
  cat_custom: 'લહેંગા-મેચ કસ્ટમ', cat_velvet: 'વેલ્વેટ બોક્સ', cat_daily: 'રોજિંદુ', cat_festive: 'તહેવાર કોમ્બો', cat_gifting: 'ગિફ્ટિંગ', cat_oxidised: 'Oxidised Silver', cat_pearl: 'Moti Pearl', cat_kids: 'Kids Bangles',
  hero1t: 'લહેંગા શેડ મેચ', hero1c: 'મારો લહેંગા મેચ કરો', hero2t: 'ફિરોઝાબાદ કારખાના ડાયરેક્ટ', hero3t: 'વેલ્વેટ બોક્સ + નામ કોતરણી',
  bestselling: 'આ અઠવાડિયાના બેસ્ટસેલર', add: 'ઉમેરો', added: 'ઉમેર્યું ✓', personaliseBox: 'વેલ્વેટ બોક્સ પર્સનલાઇઝ કરો',
  viewCart: 'કાર્ટ જુઓ', freeDelivery: 'ફ્રી ડિલિવરી', offersForYou: 'તમારા માટે ઑફર', yourCart: 'તમારો કાર્ટ',
  placeOrder: 'ઑર્ડર કરો', orderPlaced: 'ઑર્ડર થયો!', trackOrder: 'ઑર્ડર ટ્રૅક કરો',
  loginTitle: 'પાછા સ્વાગત છે', signupTitle: 'તમારું એકાઉન્ટ બનાવો', loginBtn: 'લૉગિન', signupBtn: 'એકાઉન્ટ બનાવો', guest: 'મહેમાન તરીકે આગળ વધો',
  fName: 'પૂરું નામ', fEmail: 'ઈમેઇલ સરનામું', fPassword: 'પાસવર્ડ', useMyLocation: 'મારું વર્તમાન સ્થાન વાપરો', welcome: 'નમસ્તે',
};

const KN: Partial<Record<Key, string>> = {
  tagline: 'ಕಡಾ · ಕಂಗನ್ · ಬಳೆಗಳು — ನಿಮಿಷಗಳಲ್ಲಿ ಡೆಲಿವರಿ', deliverIn: 'ಡೆಲಿವರಿ', searchPh: '"ಕೆಂಪು ಬಳೆ", "ಬ್ರೈಡಲ್ ಕಡಾ" ಹುಡುಕಿ…',
  account: 'ಖಾತೆ', cart: 'ಕಾರ್ಟ್', boutique: 'ಬೂಟಿಕ್ B2B', language: 'ಭಾಷೆ', logout: 'ಲಾಗ್ ಔಟ್',
  cat_all: 'ಎಲ್ಲಾ', cat_bridal: 'ಬ್ರೈಡಲ್ ಸೆಟ್', cat_kade: 'ಕಡಾ', cat_kangan: 'ಕಂಗನ್', cat_glass: 'ಗಾಜಿನ ಬಳೆಗಳು',
  cat_custom: 'ಲೆಹೆಂಗಾ-ಮ್ಯಾಚ್ ಕಸ್ಟಮ್', cat_velvet: 'ವೆಲ್ವೆಟ್ ಬಾಕ್ಸ್', cat_daily: 'ದೈನಂದಿನ', cat_festive: 'ಹಬ್ಬದ ಕಾಂಬೋ', cat_gifting: 'ಗಿಫ್ಟಿಂಗ್', cat_oxidised: 'Oxidised Silver', cat_pearl: 'Moti Pearl', cat_kids: 'Kids Bangles',
  hero1t: 'ಲೆಹೆಂಗಾ ಶೇಡ್ ಮ್ಯಾಚ್', hero1c: 'ನನ್ನ ಲೆಹೆಂಗಾ ಮ್ಯಾಚ್ ಮಾಡಿ', hero2t: 'ಫಿರೋಜಾಬಾದ್ ಕಾರ್ಖಾನಾ ಡೈರೆಕ್ಟ್', hero3t: 'ವೆಲ್ವೆಟ್ ಬಾಕ್ಸ್ + ಹೆಸರು ಕೆತ್ತನೆ',
  bestselling: 'ಈ ವಾರದ ಬೆಸ್ಟ್‌ಸೆಲ್ಲರ್‌ಗಳು', add: 'ಸೇರಿಸಿ', added: 'ಸೇರಿಸಲಾಗಿದೆ ✓', personaliseBox: 'ವೆಲ್ವೆಟ್ ಬಾಕ್ಸ್ ಪರ್ಸನಲೈಸ್ ಮಾಡಿ',
  viewCart: 'ಕಾರ್ಟ್ ನೋಡಿ', freeDelivery: 'ಉಚಿತ ಡೆಲಿವರಿ', offersForYou: 'ನಿಮಗಾಗಿ ಆಫರ್‌ಗಳು', yourCart: 'ನಿಮ್ಮ ಕಾರ್ಟ್',
  placeOrder: 'ಆರ್ಡರ್ ಮಾಡಿ', orderPlaced: 'ಆರ್ಡರ್ ಆಯಿತು!', trackOrder: 'ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
  loginTitle: 'ಮರಳಿ ಸ್ವಾಗತ', signupTitle: 'ನಿಮ್ಮ ಖಾತೆ ರಚಿಸಿ', loginBtn: 'ಲಾಗಿನ್', signupBtn: 'ಖಾತೆ ರಚಿಸಿ', guest: 'ಅತಿಥಿಯಾಗಿ ಮುಂದುವರಿಯಿರಿ',
  fName: 'ಪೂರ್ಣ ಹೆಸರು', fEmail: 'ಇಮೇಲ್ ವಿಳಾಸ', fPassword: 'ಪಾಸ್‌ವರ್ಡ್', useMyLocation: 'ನನ್ನ ಪ್ರಸ್ತುತ ಸ್ಥಳ ಬಳಸಿ', welcome: 'ನಮಸ್ಕಾರ',
};

const PA: Partial<Record<Key, string>> = {
  tagline: 'ਕੜਾ · ਕੰਗਨ · ਚੂੜੀਆਂ — ਮਿੰਟਾਂ ਵਿੱਚ ਡਿਲਿਵਰੀ', deliverIn: 'ਡਿਲਿਵਰੀ', searchPh: '"ਲਾਲ ਚੂੜੀ", "ਬ੍ਰਾਈਡਲ ਕੜਾ" ਖੋਜੋ…',
  account: 'ਅਕਾਊਂਟ', cart: 'ਕਾਰਟ', boutique: 'ਬੁਟੀਕ B2B', language: 'ਭਾਸ਼ਾ', logout: 'ਲੌਗ ਆਉਟ',
  cat_all: 'ਸਭ', cat_bridal: 'ਬ੍ਰਾਈਡਲ ਸੈੱਟ', cat_kade: 'ਕੜੇ', cat_kangan: 'ਕੰਗਨ', cat_glass: 'ਸ਼ੀਸ਼ੇ ਦੀਆਂ ਚੂੜੀਆਂ',
  cat_custom: 'ਲਹਿੰਗਾ-ਮੈਚ ਕਸਟਮ', cat_velvet: 'ਵੈਲਵਟ ਬਾਕਸ', cat_daily: 'ਰੋਜ਼ਾਨਾ', cat_festive: 'ਤਿਉਹਾਰ ਕੰਬੋ', cat_gifting: 'ਗਿਫਟਿੰਗ', cat_oxidised: 'Oxidised Silver', cat_pearl: 'Moti Pearl', cat_kids: 'Kids Bangles',
  hero1t: 'ਲਹਿੰਗਾ ਸ਼ੇਡ ਮੈਚ', hero1c: 'ਮੇਰਾ ਲਹਿੰਗਾ ਮੈਚ ਕਰੋ', hero2t: 'ਫਿਰੋਜ਼ਾਬਾਦ ਕਾਰਖਾਨਾ ਡਾਇਰੈਕਟ', hero3t: 'ਵੈਲਵਟ ਬਾਕਸ + ਨਾਮ ਉੱਕਰੀ',
  bestselling: 'ਇਸ ਹਫ਼ਤੇ ਦੇ ਬੈਸਟਸੈਲਰ', add: 'ਜੋੜੋ', added: 'ਜੋੜਿਆ ✓', personaliseBox: 'ਵੈਲਵਟ ਬਾਕਸ ਪਰਸਨਲਾਈਜ਼ ਕਰੋ',
  viewCart: 'ਕਾਰਟ ਵੇਖੋ', freeDelivery: 'ਮੁਫ਼ਤ ਡਿਲਿਵਰੀ', offersForYou: 'ਤੁਹਾਡੇ ਲਈ ਆਫ਼ਰ', yourCart: 'ਤੁਹਾਡਾ ਕਾਰਟ',
  placeOrder: 'ਆਰਡਰ ਕਰੋ', orderPlaced: 'ਆਰਡਰ ਹੋਇਆ!', trackOrder: 'ਆਰਡਰ ਟ੍ਰੈਕ ਕਰੋ',
  loginTitle: 'ਵਾਪਸ ਸਵਾਗਤ ਹੈ', signupTitle: 'ਆਪਣਾ ਅਕਾਊਂਟ ਬਣਾਓ', loginBtn: 'ਲੌਗਇਨ', signupBtn: 'ਅਕਾਊਂਟ ਬਣਾਓ', guest: 'ਮਹਿਮਾਨ ਵਾਂਗ ਅੱਗੇ ਵਧੋ',
  fName: 'ਪੂਰਾ ਨਾਮ', fEmail: 'ਈਮੇਲ ਪਤਾ', fPassword: 'ਪਾਸਵਰਡ', useMyLocation: 'ਮੇਰੀ ਮੌਜੂਦਾ ਸਥਿਤੀ ਵਰਤੋ', welcome: 'ਸਤਿ ਸ਼੍ਰੀ ਅਕਾਲ',
};

const ML: Partial<Record<Key, string>> = {
  tagline: 'കട · കങ്കൺ · വളകൾ — മിനിറ്റുകളിൽ ഡെലിവറി', deliverIn: 'ഡെലിവറി', searchPh: '"ചുവന്ന വള", "ബ്രൈഡൽ കട" തിരയൂ…',
  account: 'അക്കൗണ്ട്', cart: 'കാർട്ട്', boutique: 'ബൂട്ടിക് B2B', language: 'ഭാഷ', logout: 'ലോഗ് ഔട്ട്',
  cat_all: 'എല്ലാം', cat_bridal: 'ബ്രൈഡൽ സെറ്റ്', cat_kade: 'കടകൾ', cat_kangan: 'കങ്കൺ', cat_glass: 'ഗ്ലാസ് വളകൾ',
  cat_custom: 'ലഹങ്ക-മാച്ച് കസ്റ്റം', cat_velvet: 'വെൽവെറ്റ് ബോക്സ്', cat_daily: 'ദൈനംദിനം', cat_festive: 'ഉത്സവ കോമ്പോ', cat_gifting: 'ഗിഫ്റ്റിംഗ്', cat_oxidised: 'Oxidised Silver', cat_pearl: 'Moti Pearl', cat_kids: 'Kids Bangles',
  hero1t: 'ലഹങ്ക ഷെയ്ഡ് മാച്ച്', hero1c: 'എന്റെ ലഹങ്ക മാച്ച് ചെയ്യൂ', hero2t: 'ഫിറോസാബാദ് കർഖാന ഡയറക്ട്', hero3t: 'വെൽവെറ്റ് ബോക്സ് + പേര് കൊത്തൽ',
  bestselling: 'ഈ ആഴ്ചയിലെ ബെസ്റ്റ്സെല്ലറുകൾ', add: 'ചേർക്കൂ', added: 'ചേർത്തു ✓', personaliseBox: 'വെൽവെറ്റ് ബോക്സ് പേഴ്സണലൈസ് ചെയ്യൂ',
  viewCart: 'കാർട്ട് കാണൂ', freeDelivery: 'സൗജന്യ ഡെലിവറി', offersForYou: 'നിങ്ങൾക്കുള്ള ഓഫറുകൾ', yourCart: 'നിങ്ങളുടെ കാർട്ട്',
  placeOrder: 'ഓർഡർ ചെയ്യൂ', orderPlaced: 'ഓർഡർ ചെയ്തു!', trackOrder: 'ഓർഡർ ട്രാക്ക് ചെയ്യൂ',
  loginTitle: 'തിരികെ സ്വാഗതം', signupTitle: 'നിങ്ങളുടെ അക്കൗണ്ട് ഉണ്ടാക്കൂ', loginBtn: 'ലോഗിൻ', signupBtn: 'അക്കൗണ്ട് ഉണ്ടാക്കൂ', guest: 'അതിഥിയായി തുടരൂ',
  fName: 'പൂർണ്ണ നാമം', fEmail: 'ഇമെയിൽ വിലാസം', fPassword: 'പാസ്‌വേഡ്', useMyLocation: 'എന്റെ നിലവിലെ സ്ഥാനം ഉപയോഗിക്കൂ', welcome: 'നമസ്കാരം',
};

export const DICT: Record<LangId, Partial<Record<Key, string>>> = {
  en: EN, hi: HI, hinglish: HINGLISH, mr: MR, bn: BN, ta: TA, te: TE, gu: GU, kn: KN, pa: PA, ml: ML,
};

export function t(lang: LangId, key: Key): string {
  return DICT[lang]?.[key] || EN[key] || key;
}
export const langLabel = (id: LangId) => LANGS.find((l) => l.id === id)?.native || id;

/** Language-aware inline strings: pure English when English is selected,
 *  Hinglish otherwise (brand voice). Use for strings not in the Key DICT. */
export function L(lang: LangId, en: string, hi?: string): string {
  return lang === 'en' ? en : (hi ?? en);
}
