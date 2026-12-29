/* =====================================================================
   TATVA WEBS · Smart assistant (English · ಕನ್ನಡ · हिन्दी)
   Self-contained: this one file adds its own button, window and styles.
   Free, no server, no API key. Add <script src="chatbot.js"></script>
   just before </body> in index.html.

   EDIT THE BLOCK BELOW to change contact details, prices and timelines.
   ===================================================================== */
const TB_CONFIG = {
  brand: "Tatva Webs",
  whatsapp: "919916732112",        // digits only, with country code
  email: "tatvawebs@gmail.com",
  // Leave a price empty ("") and the bot says "depends on scope, free quote".
  // Example: landing: "₹4,999 onwards"
  prices:   { landing: "", website: "", webapp: "", poster: "" },
  timeline: ""                     // example: "Landing pages: 3-5 days. Websites: 1-3 weeks."
};
/* ===================================================================== */

(() => {
  "use strict";
  const C = TB_CONFIG;
  const LANGS = { en: "EN", kn: "ಕನ್ನಡ", hi: "हिन्दी" };

  /* ---------- UI text ---------- */
  const UI = {
    en: {
      title: "Tatva Assistant", sub: "Usually replies instantly", ph: "Type your question…", send: "Send",
      hello: "Hi! 👋 I'm the Tatva Webs assistant. I can tell you about our services, process and pricing, or take your project details.",
      tip: "Need a website? Ask me 👋",
      fallback: "I'm not sure I got that. Pick an option below, or talk to the team directly on WhatsApp.",
      chips: { services: "Our services", price: "Pricing", process: "How we work", time: "Timeline", start: "Start a project", contact: "Contact" },
      wa: "Chat on WhatsApp", mail: "Send by email", again: "Start over", skip: "Skip",
      askName: "Great, let's get your project started. What's your name?",
      askPhone: (n) => `Nice to meet you, ${n}! What's your phone / WhatsApp number?`,
      badPhone: "That doesn't look like a valid number. Please enter at least 10 digits.",
      askService: "What do you need?",
      askDetails: "Tell us a little about the project (goal, business type, deadline). Or tap Skip.",
      done: "Thanks! Here is your summary. Tap a button below to send it to our team.",
      sum: { name: "Name", phone: "Phone", service: "Service", details: "Details" },
      msgHead: "Hi Tatva Webs, I'd like to start a project.",
      services: { landing: "Landing page", website: "Website", webapp: "Web app", poster: "Poster / design" }
    },
    kn: {
      title: "ತತ್ವ ಸಹಾಯಕ", sub: "ತಕ್ಷಣ ಉತ್ತರಿಸುತ್ತೇನೆ", ph: "ನಿಮ್ಮ ಪ್ರಶ್ನೆ ಟೈಪ್ ಮಾಡಿ…", send: "ಕಳುಹಿಸಿ",
      hello: "ನಮಸ್ಕಾರ! 👋 ನಾನು Tatva Webs ಸಹಾಯಕ. ನಮ್ಮ ಸೇವೆಗಳು, ಪ್ರಕ್ರಿಯೆ ಮತ್ತು ಬೆಲೆ ಬಗ್ಗೆ ಹೇಳುತ್ತೇನೆ, ನಿಮ್ಮ ಪ್ರಾಜೆಕ್ಟ್ ವಿವರಗಳನ್ನೂ ತೆಗೆದುಕೊಳ್ಳುತ್ತೇನೆ.",
      tip: "ವೆಬ್‌ಸೈಟ್ ಬೇಕೇ? ಕೇಳಿ 👋",
      fallback: "ನನಗೆ ಅರ್ಥವಾಗಲಿಲ್ಲ. ಕೆಳಗಿನ ಆಯ್ಕೆ ಆರಿಸಿ, ಅಥವಾ WhatsApp ನಲ್ಲಿ ತಂಡದ ಜೊತೆ ನೇರವಾಗಿ ಮಾತನಾಡಿ.",
      chips: { services: "ನಮ್ಮ ಸೇವೆಗಳು", price: "ಬೆಲೆ", process: "ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತೇವೆ", time: "ಸಮಯ", start: "ಪ್ರಾಜೆಕ್ಟ್ ಶುರು ಮಾಡಿ", contact: "ಸಂಪರ್ಕ" },
      wa: "WhatsApp ನಲ್ಲಿ ಮಾತನಾಡಿ", mail: "ಇಮೇಲ್ ಕಳುಹಿಸಿ", again: "ಮತ್ತೆ ಶುರು ಮಾಡಿ", skip: "ಬಿಡಿ",
      askName: "ಸರಿ, ನಿಮ್ಮ ಪ್ರಾಜೆಕ್ಟ್ ಶುರು ಮಾಡೋಣ. ನಿಮ್ಮ ಹೆಸರೇನು?",
      askPhone: (n) => `ಪರಿಚಯವಾಗಿ ಖುಷಿ, ${n}! ನಿಮ್ಮ ಫೋನ್ / WhatsApp ನಂಬರ್ ಏನು?`,
      badPhone: "ಇದು ಸರಿಯಾದ ನಂಬರ್ ಅಲ್ಲ ಅನಿಸುತ್ತದೆ. ಕನಿಷ್ಠ 10 ಅಂಕೆ ನೀಡಿ.",
      askService: "ನಿಮಗೆ ಏನು ಬೇಕು?",
      askDetails: "ಪ್ರಾಜೆಕ್ಟ್ ಬಗ್ಗೆ ಸ್ವಲ್ಪ ಹೇಳಿ (ಉದ್ದೇಶ, ವ್ಯಾಪಾರದ ವಿಧ, ಗಡುವು). ಅಥವಾ 'ಬಿಡಿ' ಒತ್ತಿ.",
      done: "ಧನ್ಯವಾದ! ಇಲ್ಲಿದೆ ನಿಮ್ಮ ಸಾರಾಂಶ. ನಮ್ಮ ತಂಡಕ್ಕೆ ಕಳುಹಿಸಲು ಕೆಳಗಿನ ಬಟನ್ ಒತ್ತಿ.",
      sum: { name: "ಹೆಸರು", phone: "ಫೋನ್", service: "ಸೇವೆ", details: "ವಿವರ" },
      msgHead: "ನಮಸ್ಕಾರ Tatva Webs, ನಾನು ಒಂದು ಪ್ರಾಜೆಕ್ಟ್ ಶುರು ಮಾಡಲು ಬಯಸುತ್ತೇನೆ.",
      services: { landing: "ಲ್ಯಾಂಡಿಂಗ್ ಪೇಜ್", website: "ವೆಬ್‌ಸೈಟ್", webapp: "ವೆಬ್ ಆಪ್", poster: "ಪೋಸ್ಟರ್ / ಡಿಸೈನ್" }
    },
    hi: {
      title: "तत्व असिस्टेंट", sub: "तुरंत जवाब देता हूँ", ph: "अपना सवाल लिखें…", send: "भेजें",
      hello: "नमस्ते! 👋 मैं Tatva Webs का असिस्टेंट हूँ। मैं हमारी सेवाओं, प्रक्रिया और कीमत के बारे में बता सकता हूँ, और आपके प्रोजेक्ट की जानकारी भी ले सकता हूँ।",
      tip: "वेबसाइट चाहिए? पूछिए 👋",
      fallback: "मैं समझ नहीं पाया। नीचे से कोई विकल्प चुनें, या सीधे WhatsApp पर टीम से बात करें।",
      chips: { services: "हमारी सेवाएँ", price: "कीमत", process: "हम कैसे काम करते हैं", time: "समय", start: "प्रोजेक्ट शुरू करें", contact: "संपर्क" },
      wa: "WhatsApp पर बात करें", mail: "ईमेल भेजें", again: "फिर से शुरू करें", skip: "छोड़ें",
      askName: "ठीक है, चलिए आपका प्रोजेक्ट शुरू करते हैं। आपका नाम क्या है?",
      askPhone: (n) => `आपसे मिलकर अच्छा लगा, ${n}! आपका फ़ोन / WhatsApp नंबर क्या है?`,
      badPhone: "यह सही नंबर नहीं लग रहा। कृपया कम से कम 10 अंक लिखें।",
      askService: "आपको क्या चाहिए?",
      askDetails: "प्रोजेक्ट के बारे में थोड़ा बताएँ (लक्ष्य, बिज़नेस का प्रकार, डेडलाइन)। या 'छोड़ें' दबाएँ।",
      done: "धन्यवाद! यह आपका सारांश है। हमारी टीम को भेजने के लिए नीचे का बटन दबाएँ।",
      sum: { name: "नाम", phone: "फ़ोन", service: "सेवा", details: "विवरण" },
      msgHead: "नमस्ते Tatva Webs, मैं एक प्रोजेक्ट शुरू करना चाहता/चाहती हूँ।",
      services: { landing: "लैंडिंग पेज", website: "वेबसाइट", webapp: "वेब ऐप", poster: "पोस्टर / डिज़ाइन" }
    }
  };

  /* ---------- Answers ---------- */
  const priceLine = (k, l) => C.prices[k] ? `${UI[l].services[k]}: ${C.prices[k]}` : "";
  const A = {
    greet: {
      en: "Hello! How can I help you today?", kn: "ನಮಸ್ಕಾರ! ಇಂದು ನಾನು ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?", hi: "नमस्ते! आज मैं आपकी कैसे मदद करूँ?"
    },
    services: {
      en: "We build four things:\n• Landing pages\n• Websites\n• Web apps\n• Posters and design\nAsk me about any of them, or tap Start a project.",
      kn: "ನಾವು ನಾಲ್ಕು ಕೆಲಸ ಮಾಡುತ್ತೇವೆ:\n• ಲ್ಯಾಂಡಿಂಗ್ ಪೇಜ್\n• ವೆಬ್‌ಸೈಟ್\n• ವೆಬ್ ಆಪ್\n• ಪೋಸ್ಟರ್ ಮತ್ತು ಡಿಸೈನ್\nಯಾವುದರ ಬಗ್ಗೆಯಾದರೂ ಕೇಳಿ, ಅಥವಾ 'ಪ್ರಾಜೆಕ್ಟ್ ಶುರು ಮಾಡಿ' ಒತ್ತಿ.",
      hi: "हम चार चीज़ें बनाते हैं:\n• लैंडिंग पेज\n• वेबसाइट\n• वेब ऐप\n• पोस्टर और डिज़ाइन\nकिसी के भी बारे में पूछें, या 'प्रोजेक्ट शुरू करें' दबाएँ।"
    },
    landing: {
      en: "A landing page is a single focused page that turns visitors into enquiries. It suits a launch, an offer or a small business. It is mobile-friendly and built to load fast.",
      kn: "ಲ್ಯಾಂಡಿಂಗ್ ಪೇಜ್ ಎಂದರೆ ಭೇಟಿ ನೀಡುವವರನ್ನು ಗ್ರಾಹಕರನ್ನಾಗಿ ಮಾಡುವ ಒಂದೇ ಪುಟ. ಹೊಸ ಲಾಂಚ್, ಆಫರ್ ಅಥವಾ ಸಣ್ಣ ವ್ಯಾಪಾರಕ್ಕೆ ಸೂಕ್ತ. ಮೊಬೈಲ್‌ನಲ್ಲಿ ಚೆನ್ನಾಗಿ ಕಾಣುತ್ತದೆ ಮತ್ತು ಬೇಗ ತೆರೆಯುತ್ತದೆ.",
      hi: "लैंडिंग पेज एक फ़ोकस्ड पेज होता है जो विज़िटर को ग्राहक बनाता है। लॉन्च, ऑफ़र या छोटे बिज़नेस के लिए सही है। यह मोबाइल-फ्रेंडली और तेज़ लोड होने वाला बनता है।"
    },
    website: {
      en: "A website has several pages (home, about, services, contact and more) and gives your brand a professional home online. We design it around your brand and make it work on phones, tablets and desktops.",
      kn: "ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಹಲವು ಪುಟಗಳಿರುತ್ತವೆ (ಮುಖಪುಟ, ನಮ್ಮ ಬಗ್ಗೆ, ಸೇವೆಗಳು, ಸಂಪರ್ಕ ಇತ್ಯಾದಿ). ನಿಮ್ಮ ಬ್ರಾಂಡ್‌ಗೆ ತಕ್ಕಂತೆ ಡಿಸೈನ್ ಮಾಡಿ, ಫೋನ್, ಟ್ಯಾಬ್ಲೆಟ್ ಮತ್ತು ಕಂಪ್ಯೂಟರ್‌ನಲ್ಲಿ ಕೆಲಸ ಮಾಡುವಂತೆ ಮಾಡುತ್ತೇವೆ.",
      hi: "वेबसाइट में कई पेज होते हैं (होम, अबाउट, सेवाएँ, संपर्क आदि) और यह आपके ब्रांड को ऑनलाइन एक प्रोफेशनल घर देती है। हम इसे आपके ब्रांड के हिसाब से डिज़ाइन करते हैं और फ़ोन, टैबलेट व डेस्कटॉप पर चलने लायक बनाते हैं।"
    },
    webapp: {
      en: "A web app is a website that does something: logins, dashboards, bookings, forms that save data and similar tools. Tell us what you want it to do and we will scope it.",
      kn: "ವೆಬ್ ಆಪ್ ಎಂದರೆ ಕೆಲಸ ಮಾಡುವ ವೆಬ್‌ಸೈಟ್: ಲಾಗಿನ್, ಡ್ಯಾಶ್‌ಬೋರ್ಡ್, ಬುಕಿಂಗ್, ಡೇಟಾ ಉಳಿಸುವ ಫಾರ್ಮ್ ಇತ್ಯಾದಿ. ನಿಮಗೆ ಏನು ಬೇಕೆಂದು ಹೇಳಿ, ನಾವು ಯೋಜನೆ ಮಾಡುತ್ತೇವೆ.",
      hi: "वेब ऐप ऐसी वेबसाइट है जो कुछ काम करती है: लॉगिन, डैशबोर्ड, बुकिंग, डेटा सेव करने वाले फ़ॉर्म आदि। आप बताइए क्या चाहिए, हम उसका स्कोप तैयार करेंगे।"
    },
    poster: {
      en: "We design posters, flyers and social media creatives that match your brand. Share your text, logo and the size you need.",
      kn: "ನಿಮ್ಮ ಬ್ರಾಂಡ್‌ಗೆ ತಕ್ಕಂತೆ ಪೋಸ್ಟರ್, ಫ್ಲೈಯರ್ ಮತ್ತು ಸೋಷಿಯಲ್ ಮೀಡಿಯಾ ಡಿಸೈನ್ ಮಾಡುತ್ತೇವೆ. ನಿಮ್ಮ ಬರಹ, ಲೋಗೋ ಮತ್ತು ಬೇಕಾದ ಗಾತ್ರ ತಿಳಿಸಿ.",
      hi: "हम आपके ब्रांड के अनुसार पोस्टर, फ़्लायर और सोशल मीडिया क्रिएटिव डिज़ाइन करते हैं। अपना टेक्स्ट, लोगो और ज़रूरी साइज़ बताइए।"
    },
    price: {
      en: () => {
        const lines = ["landing", "website", "webapp", "poster"].map((k) => priceLine(k, "en")).filter(Boolean);
        return lines.length ? "Our pricing:\n• " + lines.join("\n• ") + "\nThe final price depends on pages, features and deadline. We give a free quote." :
          "The price depends on the number of pages, features and deadline, so we quote each project separately. The quote is free. Tap Start a project, or message us on WhatsApp.";
      },
      kn: () => {
        const lines = ["landing", "website", "webapp", "poster"].map((k) => priceLine(k, "kn")).filter(Boolean);
        return lines.length ? "ನಮ್ಮ ಬೆಲೆ:\n• " + lines.join("\n• ") + "\nಅಂತಿಮ ಬೆಲೆ ಪುಟಗಳು, ಫೀಚರ್ ಮತ್ತು ಗಡುವಿನ ಮೇಲೆ ಅವಲಂಬಿತ. ಕೋಟ್ ಉಚಿತ." :
          "ಬೆಲೆ ಪುಟಗಳ ಸಂಖ್ಯೆ, ಫೀಚರ್ ಮತ್ತು ಗಡುವಿನ ಮೇಲೆ ಅವಲಂಬಿತ, ಹಾಗಾಗಿ ಪ್ರತಿ ಪ್ರಾಜೆಕ್ಟ್‌ಗೆ ಬೇರೆ ಕೋಟ್ ಕೊಡುತ್ತೇವೆ. ಕೋಟ್ ಉಚಿತ. 'ಪ್ರಾಜೆಕ್ಟ್ ಶುರು ಮಾಡಿ' ಒತ್ತಿ ಅಥವಾ WhatsApp ಮಾಡಿ.";
      },
      hi: () => {
        const lines = ["landing", "website", "webapp", "poster"].map((k) => priceLine(k, "hi")).filter(Boolean);
        return lines.length ? "हमारी कीमतें:\n• " + lines.join("\n• ") + "\nअंतिम कीमत पेज, फ़ीचर और डेडलाइन पर निर्भर करती है। कोट मुफ़्त है।" :
          "कीमत पेज की संख्या, फ़ीचर और डेडलाइन पर निर्भर करती है, इसलिए हम हर प्रोजेक्ट का अलग कोट देते हैं। कोट मुफ़्त है। 'प्रोजेक्ट शुरू करें' दबाएँ या WhatsApp करें।";
      }
    },
    time: {
      en: () => C.timeline || "The timeline depends on the size of the project. Landing pages are usually the quickest. We confirm a date once we know your pages, content and features.",
      kn: () => C.timeline || "ಸಮಯ ಪ್ರಾಜೆಕ್ಟ್‌ನ ಗಾತ್ರದ ಮೇಲೆ ಅವಲಂಬಿತ. ಲ್ಯಾಂಡಿಂಗ್ ಪೇಜ್ ಸಾಮಾನ್ಯವಾಗಿ ಬೇಗ ಆಗುತ್ತದೆ. ನಿಮ್ಮ ಪುಟಗಳು, ಕಂಟೆಂಟ್ ಮತ್ತು ಫೀಚರ್ ತಿಳಿದ ಮೇಲೆ ದಿನಾಂಕ ಖಚಿತಪಡಿಸುತ್ತೇವೆ.",
      hi: () => C.timeline || "समय प्रोजेक्ट के आकार पर निर्भर करता है। लैंडिंग पेज आमतौर पर सबसे जल्दी बनते हैं। आपके पेज, कंटेंट और फ़ीचर जानने के बाद हम तारीख पक्की करते हैं।"
    },
    process: {
      en: "Our process has 4 steps:\n1. Talk: you tell us your goal, audience, budget and deadline.\n2. Design: we share a layout and visual style for your feedback.\n3. Build: we code it and test it on phones, tablets and desktops.\n4. Launch: we put it online and show you how to manage it.",
      kn: "ನಮ್ಮ ಪ್ರಕ್ರಿಯೆ 4 ಹಂತ:\n1. ಮಾತುಕತೆ: ನಿಮ್ಮ ಗುರಿ, ಗ್ರಾಹಕರು, ಬಜೆಟ್ ಮತ್ತು ಗಡುವು ಹೇಳಿ.\n2. ಡಿಸೈನ್: ಲೇಔಟ್ ಮತ್ತು ಸ್ಟೈಲ್ ತೋರಿಸಿ ನಿಮ್ಮ ಅಭಿಪ್ರಾಯ ಪಡೆಯುತ್ತೇವೆ.\n3. ಬಿಲ್ಡ್: ಕೋಡ್ ಮಾಡಿ ಫೋನ್, ಟ್ಯಾಬ್ಲೆಟ್, ಕಂಪ್ಯೂಟರ್‌ನಲ್ಲಿ ಪರೀಕ್ಷಿಸುತ್ತೇವೆ.\n4. ಲಾಂಚ್: ಆನ್‌ಲೈನ್ ಮಾಡಿ ನಿರ್ವಹಿಸುವುದು ಹೇಗೆಂದು ತೋರಿಸುತ್ತೇವೆ.",
      hi: "हमारी प्रक्रिया 4 चरणों में होती है:\n1. बातचीत: आप अपना लक्ष्य, ऑडियंस, बजट और डेडलाइन बताते हैं।\n2. डिज़ाइन: हम लेआउट और स्टाइल दिखाकर आपका फ़ीडबैक लेते हैं।\n3. बिल्ड: हम कोड करके फ़ोन, टैबलेट और डेस्कटॉप पर टेस्ट करते हैं।\n4. लॉन्च: हम इसे ऑनलाइन करते हैं और मैनेज करना सिखाते हैं।"
    },
    why: {
      en: "What you get with us:\n• Made for you: your colours, voice and goals, no copy-paste templates\n• Phone first: most visitors arrive on mobile, so we design for that screen first\n• Direct contact: you talk to the people doing the work",
      kn: "ನಮ್ಮ ಜೊತೆ ನಿಮಗೆ ಸಿಗುವುದು:\n• ನಿಮಗಾಗಿ ಮಾಡಿದ್ದು: ನಿಮ್ಮ ಬಣ್ಣ, ಧ್ವನಿ, ಗುರಿ, ರೆಡಿಮೇಡ್ ಟೆಂಪ್ಲೇಟ್ ಅಲ್ಲ\n• ಮೊಬೈಲ್ ಮೊದಲು: ಹೆಚ್ಚಿನವರು ಮೊಬೈಲ್‌ನಲ್ಲಿ ನೋಡುತ್ತಾರೆ, ಹಾಗಾಗಿ ಆ ಪರದೆಗೆ ಮೊದಲು ಡಿಸೈನ್ ಮಾಡುತ್ತೇವೆ\n• ನೇರ ಸಂಪರ್ಕ: ಕೆಲಸ ಮಾಡುವವರ ಜೊತೆಯೇ ಮಾತನಾಡುತ್ತೀರಿ",
      hi: "हमारे साथ आपको मिलता है:\n• आपके लिए बना: आपके रंग, आवाज़ और लक्ष्य, कोई कॉपी-पेस्ट टेम्पलेट नहीं\n• फ़ोन पहले: ज़्यादातर विज़िटर मोबाइल पर आते हैं, इसलिए हम पहले उसी स्क्रीन के लिए डिज़ाइन करते हैं\n• सीधा संपर्क: आप काम करने वालों से सीधे बात करते हैं"
    },
    work: {
      en: "The Before / After section on this page shows the kind of upgrade we aim for. For demos and samples, message us on WhatsApp.",
      kn: "ಈ ಪುಟದ Before / After ವಿಭಾಗದಲ್ಲಿ ನಾವು ಮಾಡುವ ಬದಲಾವಣೆ ಕಾಣಬಹುದು. ಡೆಮೊ ಮತ್ತು ಮಾದರಿಗಳಿಗೆ WhatsApp ಮಾಡಿ.",
      hi: "इस पेज का Before / After सेक्शन दिखाता है कि हम कैसा अपग्रेड करते हैं। डेमो और सैंपल के लिए WhatsApp पर मैसेज करें।"
    },
    contact: {
      en: () => `You can reach us here:\n• WhatsApp: +${C.whatsapp}\n• Email: ${C.email}`,
      kn: () => `ನಮ್ಮನ್ನು ಇಲ್ಲಿ ಸಂಪರ್ಕಿಸಿ:\n• WhatsApp: +${C.whatsapp}\n• ಇಮೇಲ್: ${C.email}`,
      hi: () => `हमसे यहाँ संपर्क करें:\n• WhatsApp: +${C.whatsapp}\n• ईमेल: ${C.email}`
    },
    thanks: {
      en: "You're welcome! Anything else I can help with?", kn: "ಸ್ವಾಗತ! ಇನ್ನೇನಾದರೂ ಸಹಾಯ ಬೇಕೇ?", hi: "आपका स्वागत है! और कुछ मदद चाहिए?"
    },
    bye: {
      en: "Bye! Message us anytime on WhatsApp.", kn: "ಹೋಗಿ ಬನ್ನಿ! ಯಾವಾಗ ಬೇಕಾದರೂ WhatsApp ಮಾಡಿ.", hi: "अलविदा! कभी भी WhatsApp पर मैसेज करें।"
    }
  };

  /* ---------- Keywords (English, Kannada, Hindi, and romanised Kannada/Hindi) ---------- */
  const KW = {
    greet:   ["hi", "hello", "hey", "hai", "namaste", "namaskara", "namaskar", "good morning", "good evening", "ನಮಸ್ಕಾರ", "ಹಲೋ", "नमस्ते", "हेलो", "हैलो"],
    services:["service", "what do you", "what can you", "offer", "do you make", "kya karte", "kya banate", "sevegalu", "ಸೇವೆ", "सेवा", "सेवाएँ"],
    landing: ["landing", "ಲ್ಯಾಂಡಿಂಗ್", "लैंडिंग", "one page", "single page"],
    website: ["website", "web site", "site", "ವೆಬ್‌ಸೈಟ್", "ವೆಬ್ಸೈಟ್", "वेबसाइट"],
    webapp:  ["web app", "webapp", "application", "dashboard", "login", "software", "ವೆಬ್ ಆಪ್", "ಆಪ್", "ऐप", "एप", "ऐप्लिकेशन"],
    poster:  ["poster", "flyer", "banner", "graphic", "creative", "logo", "ಪೋಸ್ಟರ್", "ಡಿಸೈನ್", "पोस्टर", "डिज़ाइन", "डिजाइन"],
    price:   ["price", "pricing", "cost", "how much", "charge", "rate", "budget", "quote", "fees", "bele", "estu", "kitna", "kitne", "daam", "paisa", "ಬೆಲೆ", "ಎಷ್ಟು", "ದರ", "ಖರ್ಚು", "कीमत", "कितना", "कितने", "रेट", "दाम", "खर्च", "पैसे"],
    time:    ["how long", "timeline", "deadline", "delivery", "how many days", "days", "duration", "eshtu dina", "yavaga", "kab tak", "kitne din", "ಎಷ್ಟು ದಿನ", "ಯಾವಾಗ", "ಸಮಯ", "कितने दिन", "कब तक", "समय", "कब"],
    process: ["process", "steps", "how do you work", "how it works", "how does it work", "procedure", "ಪ್ರಕ್ರಿಯೆ", "ಹಂತ", "प्रक्रिया", "चरण", "kaise kaam"],
    why:     ["why", "trust", "experience", "mobile friendly", "responsive", "better than", "ಯಾಕೆ", "ಏಕೆ", "क्यों", "kyun"],
    work:    ["portfolio", "samples", "sample", "examples", "previous work", "past work", "demo", "ಮಾದರಿ", "ಕೆಲಸದ", "सैंपल", "पोर्टफोलियो", "डेमो"],
    contact: ["contact", "phone", "number", "email", "mail", "whatsapp", "call", "reach", "address", "ಸಂಪರ್ಕ", "ನಂಬರ್", "ಫೋನ್", "संपर्क", "नंबर", "फ़ोन", "फोन"],
    start:   ["start", "get started", "begin", "book", "hire", "order", "i want", "i need", "need a", "want a", "project", "beku", "chahiye", "shuru", "ಬೇಕು", "ಶುರು", "ಪ್ರಾಜೆಕ್ಟ್", "चाहिए", "शुरू", "प्रोजेक्ट"],
    thanks:  ["thanks", "thank you", "thx", "tq", "dhanyavad", "shukriya", "ಧನ್ಯವಾದ", "धन्यवाद", "शुक्रिया"],
    bye:     ["bye", "goodbye", "see you", "ok bye", "ಬೈ", "ಹೋಗಿ ಬರುತ್ತೇನೆ", "अलविदा", "बाय"]
  };
  const CHIP_ORDER = ["services", "price", "process", "time", "start", "contact"];

  const detectLang = (t) => /[\u0C80-\u0CFF]/.test(t) ? "kn" : /[\u0900-\u097F]/.test(t) ? "hi" : null;
  const match = (text) => {
    const t = " " + text.toLowerCase().replace(/[?!.,]/g, " ") + " ";
    let best = null, bestScore = 0;
    for (const id in KW) {
      let s = 0;
      for (const k of KW[id]) {
        const ascii = /^[a-z0-9' ]+$/.test(k);
        const hit = ascii ? (k.length <= 3 ? t.includes(" " + k + " ") : t.includes(k)) : t.includes(k);
        if (hit) s += k.length > 5 ? 2 : 1;
      }
      if (s > bestScore) { best = id; bestScore = s; }
    }
    return best;
  };

  /* ---------- Styles ---------- */
  const css = `
  .tb,.tb *{box-sizing:border-box;cursor:auto!important}
  .tb button,.tb a,.tb .tb-chip{cursor:pointer!important}
  .tb{position:fixed;right:22px;bottom:92px;z-index:130;font-family:'Manrope',system-ui,sans-serif;color:#f2f7ff}
  .tb-fab{width:58px;height:58px;border-radius:50%;border:0;background:linear-gradient(135deg,#0a6cff,#17d4ff);color:#04121c;display:grid;place-content:center;box-shadow:0 0 26px rgba(23,212,255,.5);position:relative;transition:transform .25s}
  .tb-fab:hover{transform:scale(1.08) rotate(-4deg)}
  .tb-fab svg{width:26px;height:26px}
  .tb-fab .x{display:none}.tb.open .tb-fab .c{display:none}.tb.open .tb-fab .x{display:block}
  .tb-dot{position:absolute;top:2px;right:2px;width:13px;height:13px;border-radius:50%;background:#3dff8f;border:2px solid #04070d}
  .tb.open .tb-dot,.tb.seen .tb-dot{display:none}
  .tb-tip{position:absolute;right:70px;bottom:10px;background:rgba(8,14,26,.96);border:1px solid rgba(23,212,255,.45);color:#f2f7ff;font-weight:700;font-size:.82rem;padding:9px 14px;border-radius:14px 14px 4px 14px;white-space:nowrap;opacity:0;translate:10px 0;pointer-events:none;transition:.35s}
  .tb-tip.show{opacity:1;translate:0 0}.tb.open .tb-tip{display:none}
  .tb-win{position:absolute;right:0;bottom:72px;width:380px;max-width:calc(100vw - 28px);height:min(560px,calc(100vh - 190px));display:flex;flex-direction:column;background:rgba(7,12,22,.97);border:1px solid rgba(23,212,255,.35);border-radius:20px;box-shadow:0 20px 60px rgba(0,0,0,.6),0 0 40px rgba(23,212,255,.12);overflow:hidden;opacity:0;scale:.92;translate:0 16px;pointer-events:none;transform-origin:bottom right;transition:.3s cubic-bezier(.2,.8,.2,1)}
  .tb.open .tb-win{opacity:1;scale:1;translate:0 0;pointer-events:auto}
  .tb-head{display:flex;align-items:center;gap:10px;padding:14px 14px 12px;background:linear-gradient(135deg,rgba(10,108,255,.28),rgba(23,212,255,.12));border-bottom:1px solid rgba(23,212,255,.2)}
  .tb-av{width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#0a6cff,#17d4ff);display:grid;place-content:center;font:700 .95rem 'Chakra Petch',sans-serif;color:#04121c;flex:none}
  .tb-ti{flex:1;min-width:0}.tb-ti b{display:block;font:700 .98rem 'Chakra Petch',sans-serif}
  .tb-ti span{font-size:.72rem;color:#3dff8f;display:flex;align-items:center;gap:5px}.tb-ti span::before{content:"";width:7px;height:7px;border-radius:50%;background:#3dff8f}
  .tb-lang{display:flex;gap:4px}.tb-lang button{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:#9db0c9;font:700 .72rem 'Manrope',sans-serif;padding:5px 8px;border-radius:20px}
  .tb-lang button.on{background:#17d4ff;color:#04121c;border-color:#17d4ff}
  .tb-msgs{flex:1;overflow-y:auto;padding:14px 14px 6px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin;scrollbar-color:rgba(23,212,255,.3) transparent}
  .tb-m{max-width:86%;padding:10px 13px;border-radius:16px;font-size:.9rem;line-height:1.5;white-space:pre-wrap;word-wrap:break-word;animation:tbin .3s ease both}
  .tb-m.b{background:#0e1a2e;border:1px solid rgba(23,212,255,.18);border-bottom-left-radius:4px;align-self:flex-start}
  .tb-m.u{background:linear-gradient(135deg,#0a6cff,#12b8f5);color:#fff;border-bottom-right-radius:4px;align-self:flex-end}
  .tb-m.sum{max-width:100%;width:100%;background:rgba(61,255,143,.07);border:1px solid rgba(61,255,143,.35)}
  .tb-m.sum div{display:flex;gap:8px}.tb-m.sum em{font-style:normal;color:#3dff8f;min-width:64px;font-weight:700}
  @keyframes tbin{from{opacity:0;translate:0 8px}to{opacity:1;translate:0 0}}
  .tb-typing{display:flex;gap:4px;padding:13px 14px}.tb-typing i{width:7px;height:7px;border-radius:50%;background:#17d4ff;opacity:.4;animation:tbdot 1s infinite}
  .tb-typing i:nth-child(2){animation-delay:.15s}.tb-typing i:nth-child(3){animation-delay:.3s}
  @keyframes tbdot{0%,60%,100%{translate:0 0;opacity:.35}30%{translate:0 -5px;opacity:1}}
  .tb-chips{display:flex;flex-wrap:wrap;gap:7px;padding:4px 14px 10px}
  .tb-chip{background:transparent;border:1px solid rgba(23,212,255,.5);color:#17d4ff;font:700 .78rem 'Manrope',sans-serif;padding:7px 12px;border-radius:20px;transition:.2s}
  .tb-chip:hover{background:#17d4ff;color:#04121c}
  .tb-chip.tbwa{border-color:#3dff8f;color:#3dff8f;text-decoration:none}.tb-chip.tbwa:hover{background:#3dff8f;color:#04140a}
  .tb-form{display:flex;gap:8px;padding:10px 12px 12px;border-top:1px solid rgba(23,212,255,.16)}
  .tb-form input{flex:1;min-width:0;background:#0b1424;border:1px solid rgba(23,212,255,.25);border-radius:22px;color:#f2f7ff;font:500 .9rem 'Manrope',sans-serif;padding:11px 15px;outline:0}
  .tb-form input:focus{border-color:#17d4ff}
  .tb-form button{border:0;border-radius:50%;width:42px;height:42px;background:linear-gradient(135deg,#0a6cff,#17d4ff);color:#04121c;display:grid;place-content:center;flex:none}
  .tb-form button svg{width:18px;height:18px}
  @media (max-width:560px){.tb{right:14px;bottom:84px}.tb-win{position:fixed;left:10px;right:10px;bottom:150px;width:auto;max-width:none;height:min(540px,calc(100vh - 220px))}.tb-fab{width:52px;height:52px}.tb-tip{display:none}}
  @media (prefers-reduced-motion:reduce){.tb *{animation:none!important;transition:none!important}}`;

  /* ---------- DOM ---------- */
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const box = document.createElement("div"); box.className = "tb";
  box.innerHTML = `
    <div class="tb-tip" id="tbTip"></div>
    <section class="tb-win" role="dialog" aria-label="Chat assistant">
      <div class="tb-head"><div class="tb-av">TW</div><div class="tb-ti"><b id="tbTitle"></b><span id="tbSub"></span></div><div class="tb-lang" id="tbLang"></div></div>
      <div class="tb-msgs" id="tbMsgs" aria-live="polite"></div>
      <div class="tb-chips" id="tbChips"></div>
      <form class="tb-form" id="tbForm" autocomplete="off"><input id="tbIn" maxlength="400" aria-label="Message"><button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12 2-12 2z"/></svg></button></form>
    </section>
    <button class="tb-fab" id="tbFab" aria-label="Open chat assistant"><span class="tb-dot"></span>
      <svg class="c" viewBox="0 0 24 24" fill="currentColor"><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm3 6v2h10V9zm0 4v2h6v-2z"/></svg>
      <svg class="x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
    </button>`;
  document.body.appendChild(box);
  ["pointerdown", "mousedown", "click", "touchstart", "wheel"].forEach((ev) => box.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));

  const $ = (s) => box.querySelector(s);
  const msgs = $("#tbMsgs"), chips = $("#tbChips"), input = $("#tbIn");
  let lang = "en", flow = null, lead = {}, started = false, busy = false;
  try { const s = sessionStorage.getItem("tbLang"); if (s && UI[s]) lang = s; } catch (e) {}

  /* ---------- helpers ---------- */
  const scroll = () => { msgs.scrollTop = msgs.scrollHeight; };
  const add = (text, who) => { const d = document.createElement("div"); d.className = "tb-m " + who; d.textContent = text; msgs.appendChild(d); scroll(); return d; };
  const waLink = (text) => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(text)}`;
  function setChips(list) {
    chips.innerHTML = "";
    list.forEach((c) => {
      const el = document.createElement(c.href ? "a" : "button");
      el.className = "tb-chip" + (c.cls ? " " + c.cls : ""); el.textContent = c.label; el.type = "button";
      if (c.href) { el.href = c.href; el.target = "_blank"; el.rel = "noopener"; }
      else el.addEventListener("click", c.fn);
      chips.appendChild(el);
    });
    scroll();
  }
  const mainChips = () => CHIP_ORDER.map((id) => ({ label: UI[lang].chips[id], fn: () => { add(UI[lang].chips[id], "u"); route(id); } }));
  function botSay(text, then, delay) {
    busy = true; setChips([]);
    const t = document.createElement("div"); t.className = "tb-m b tb-typing"; t.innerHTML = "<i></i><i></i><i></i>"; msgs.appendChild(t); scroll();
    setTimeout(() => { t.remove(); add(text, "b"); busy = false; if (then) then(); }, delay || Math.min(900, 350 + text.length * 4));
  }
  const ans = (id) => { const a = A[id][lang]; return typeof a === "function" ? a() : a; };

  /* ---------- lead flow ---------- */
  function startLead() {
    flow = "name"; lead = {};
    botSay(UI[lang].askName, () => input.focus());
  }
  function leadStep(text) {
    const u = UI[lang];
    if (flow === "name") { lead.name = text.slice(0, 60); flow = "phone"; botSay(u.askPhone(lead.name), () => input.focus()); return; }
    if (flow === "phone") {
      const digits = text.replace(/\D/g, "");
      if (digits.length < 10) { botSay(u.badPhone, () => input.focus(), 400); return; }
      lead.phone = text.slice(0, 20); flow = "service";
      botSay(u.askService, () => setChips(Object.keys(u.services).map((k) => ({ label: u.services[k], fn: () => { add(u.services[k], "u"); lead.service = u.services[k]; flow = "details"; botSay(u.askDetails, () => { setChips([{ label: u.skip, fn: () => { add(u.skip, "u"); lead.details = "-"; finishLead(); } }]); input.focus(); }); } }))));
      return;
    }
    if (flow === "service") { lead.service = text.slice(0, 60); flow = "details"; botSay(u.askDetails, () => { setChips([{ label: u.skip, fn: () => { add(u.skip, "u"); lead.details = "-"; finishLead(); } }]); input.focus(); }); return; }
    if (flow === "details") { lead.details = text.slice(0, 300); finishLead(); }
  }
  function finishLead() {
    const u = UI[lang]; flow = null;
    botSay(u.done, () => {
      const s = document.createElement("div"); s.className = "tb-m b sum";
      [["name", lead.name], ["phone", lead.phone], ["service", lead.service], ["details", lead.details]].forEach(([k, v]) => {
        const r = document.createElement("div"), e = document.createElement("em"), t = document.createElement("span");
        e.textContent = u.sum[k]; t.textContent = v; r.append(e, t); s.appendChild(r);
      });
      msgs.appendChild(s); scroll();
      const body = `${u.msgHead}\n\n${u.sum.name}: ${lead.name}\n${u.sum.phone}: ${lead.phone}\n${u.sum.service}: ${lead.service}\n${u.sum.details}: ${lead.details}`;
      setChips([
        { label: u.wa, href: waLink(body), cls: "tbwa" },
        { label: u.mail, href: `mailto:${C.email}?subject=${encodeURIComponent(C.brand + " enquiry: " + lead.service)}&body=${encodeURIComponent(body)}` },
        { label: u.again, fn: () => { add(u.again, "u"); startLead(); } }
      ]);
    }, 500);
  }

  /* ---------- routing ---------- */
  function route(id) {
    if (id === "start") return startLead();
    botSay(ans(id), () => {
      const extra = [];
      if (id === "contact") extra.push({ label: UI[lang].wa, href: waLink(UI[lang].msgHead), cls: "tbwa" });
      setChips([...extra, ...mainChips()]);
    });
  }
  function handle(text) {
    text = text.trim(); if (!text || busy) return;
    const dl = detectLang(text);
    if (dl && dl !== lang) setLang(dl, true);
    add(text, "u");
    if (flow) return leadStep(text);
    const id = match(text);
    if (id) return route(id);
    botSay(UI[lang].fallback, () => setChips([{ label: UI[lang].wa, href: waLink(UI[lang].msgHead), cls: "tbwa" }, ...mainChips()]));
  }

  /* ---------- language + open/close ---------- */
  function paint() {
    const u = UI[lang];
    $("#tbTitle").textContent = u.title; $("#tbSub").textContent = u.sub; input.placeholder = u.ph; $("#tbTip").textContent = u.tip;
    $("#tbLang").querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.l === lang));
  }
  function setLang(l, silent) {
    lang = l; try { sessionStorage.setItem("tbLang", l); } catch (e) {}
    paint();
    if (!silent && started && !flow) { setChips(mainChips()); }
  }
  Object.keys(LANGS).forEach((l) => {
    const b = document.createElement("button"); b.type = "button"; b.dataset.l = l; b.textContent = LANGS[l];
    b.addEventListener("click", () => { setLang(l); if (started) { add(UI[l].hello, "b"); if (!flow) setChips(mainChips()); } });
    $("#tbLang").appendChild(b);
  });
  paint();

  function open() {
    box.classList.add("open"); box.classList.add("seen");
    $("#tbFab").setAttribute("aria-label", "Close chat assistant");
    if (!started) { started = true; botSay(UI[lang].hello, () => setChips(mainChips()), 600); }
    setTimeout(() => input.focus({ preventScroll: true }), 350);
  }
  const close = () => { box.classList.remove("open"); $("#tbFab").setAttribute("aria-label", "Open chat assistant"); };
  $("#tbFab").addEventListener("click", () => (box.classList.contains("open") ? close() : open()));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && box.classList.contains("open")) close(); });
  $("#tbForm").addEventListener("submit", (e) => { e.preventDefault(); const v = input.value; input.value = ""; handle(v); });

  // one gentle nudge after a few seconds
  let nudged = false; try { nudged = sessionStorage.getItem("tbNudge") === "1"; } catch (e) {}
  if (!nudged) setTimeout(() => {
    if (box.classList.contains("open")) return;
    const tip = $("#tbTip"); tip.classList.add("show");
    try { sessionStorage.setItem("tbNudge", "1"); } catch (e) {}
    setTimeout(() => tip.classList.remove("show"), 5000);
  }, 7000);
})();