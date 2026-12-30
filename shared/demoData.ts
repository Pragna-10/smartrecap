import type { MeetingRecord } from './types.js';

export const DEMO_MEETING_ID = 'demo-q1-product-strategy';

/**
 * Realistic sample meeting for Demo Mode.
 * Clearly marked as demo data (`isDemo: true`).
 * Includes English original + Bengali, German, Hindi, and Scottish Gaelic translations.
 */
export const DEMO_MEETING: MeetingRecord = {
  id: DEMO_MEETING_ID,
  title: 'Q1 Product Strategy Discussion [DEMO]',
  createdAt: '2026-01-15T10:00:00.000Z',
  updatedAt: '2026-01-15T10:42:00.000Z',
  durationSec: 1845, // 30m 45s
  status: 'completed',
  platform: 'google_meet',
  audioSource: 'demo',
  originalLanguage: 'en',
  selectedTranslationLanguages: ['bn', 'de-DE', 'hi'],
  participants: [
    'Elena Rostova (VP of Product)',
    'Marcus Vance (Engineering Lead)',
    'Priya Nair (Product Marketing)',
    'Lukas Weber (Finance & Ops)',
  ],
  isDemo: true,
  usageStats: {
    estimatedTokens: 4820,
    estimatedCostUsd: 0.0,
    lastProvider: 'demo',
  },
  transcript: [
    {
      id: 'seg-1',
      startTimeSec: 12,
      endTimeSec: 26,
      timestamp: '00:12',
      speaker: 'Elena Rostova',
      text: 'Thanks everyone for joining the Q1 Product Strategy Discussion. Our main goal today is to finalize the Q1 roadmap, align on the engineering budget, and lock down our launch deadline.',
      confidence: 0.98,
      language: 'en',
    },
    {
      id: 'seg-2',
      startTimeSec: 34,
      endTimeSec: 52,
      timestamp: '00:34',
      speaker: 'Marcus Vance',
      text: 'From engineering, the real-time multilingual captioning pipeline is 80% complete. However, we need to prioritize either the offline IndexedDB sync or the Salesforce CRM export before launch.',
      confidence: 0.96,
      language: 'en',
    },
    {
      id: 'seg-3',
      startTimeSec: 65,
      endTimeSec: 84,
      timestamp: '01:05',
      speaker: 'Priya Nair',
      text: 'Customer interviews show that 72% of international teams care most about reliable offline meeting history and fast PDF/Markdown exports. Salesforce integration can wait until Q2.',
      confidence: 0.97,
      language: 'en',
    },
    {
      id: 'seg-4',
      startTimeSec: 95,
      endTimeSec: 118,
      timestamp: '01:35',
      speaker: 'Lukas Weber',
      text: 'Let us look at the budget. We have $45,000 allocated for AI inference and cloud infrastructure in Q1. If we route short transcripts to smaller models and reserve larger models for executive summaries, we stay 18% under budget.',
      confidence: 0.95,
      language: 'en',
    },
    {
      id: 'seg-5',
      startTimeSec: 128,
      endTimeSec: 145,
      timestamp: '02:08',
      speaker: 'Elena Rostova',
      text: 'Agreed. Let us prioritize offline IndexedDB sync and export formats for v1, and defer Salesforce CRM integration to Q2. We need to complete the product launch before Friday, February 27.',
      confidence: 0.98,
      language: 'en',
    },
    {
      id: 'seg-6',
      startTimeSec: 158,
      endTimeSec: 179,
      timestamp: '02:38',
      speaker: 'Marcus Vance',
      text: 'I will finalize the IndexedDB schema and run load tests by February 12. One open question: should we enforce a strict 100-meeting local storage cap or let users configure retention days?',
      confidence: 0.94,
      language: 'en',
    },
    {
      id: 'seg-7',
      startTimeSec: 190,
      endTimeSec: 212,
      timestamp: '03:10',
      speaker: 'Priya Nair',
      text: 'I will prepare the launch announcement and multilingual landing assets by February 20. Also, we still need legal sign-off on whether enterprise users in Switzerland require on-premise deployment or EU data residency.',
      confidence: 0.96,
      language: 'en',
    },
    {
      id: 'seg-8',
      startTimeSec: 222,
      endTimeSec: 240,
      timestamp: '03:42',
      speaker: 'Lukas Weber',
      text: 'I will send the updated Q1 AI inference cost model to Elena by Wednesday, January 21, and schedule a follow-up with Legal next week.',
      confidence: 0.97,
      language: 'en',
    },
  ],
  notes: {
    executiveSummary:
      'The team aligned on the Q1 product roadmap, prioritizing reliable offline IndexedDB meeting history and PDF/Markdown exports over Salesforce CRM integration (deferred to Q2). Finance confirmed a $45,000 Q1 AI/cloud budget with an 18% buffer via tiered model routing. The target product launch deadline is set for before Friday, February 27.',
    meetingObjective:
      'Finalize the Q1 product roadmap, prioritize launch features, align on AI infrastructure budget, and confirm the Q1 launch deadline.',
    mainDiscussionPoints: [
      {
        topic: 'Feature Prioritization (Offline Sync vs. CRM Integration)',
        details:
          'Real-time multilingual captioning is 80% complete. Customer research (72% preference) favored offline IndexedDB history and exports over Salesforce CRM.',
        timestampRef: '00:34 - 01:05',
      },
      {
        topic: 'Q1 AI Inference & Cloud Budget',
        details:
          '$45,000 allocated for Q1. Tiered routing (smaller models for short transcripts, larger models for summaries) keeps spend 18% under budget.',
        timestampRef: '01:35',
      },
      {
        topic: 'Launch Timeline & Readiness',
        details:
          'Launch deadline locked before Friday, February 27, with engineering load tests by February 12 and marketing assets by February 20.',
        timestampRef: '02:08 - 03:10',
      },
    ],
    keyTakeaways: [
      '72% of interviewed international teams prioritize offline meeting history and fast PDF/Markdown exports.',
      'Tiered AI model routing reduces Q1 inference costs by an estimated 18% within the $45,000 budget.',
      'Swiss/EU enterprise data residency requirements need legal clarification before enterprise rollout.',
    ],
    decisionsMade: [
      {
        id: 'dec-1',
        decision: 'Prioritize offline IndexedDB sync and PDF/Markdown/TXT exports for Q1 v1 launch.',
        context: 'Backed by 72% customer interview preference.',
        timestampRef: '02:08',
      },
      {
        id: 'dec-2',
        decision: 'Defer Salesforce CRM integration to Q2.',
        context: 'Allows engineering to focus on core reliability before launch.',
        timestampRef: '02:08',
      },
      {
        id: 'dec-3',
        decision: 'Adopt tiered AI model routing within the $45,000 Q1 budget.',
        context: 'Projected to keep spend 18% under budget.',
        timestampRef: '01:35',
      },
      {
        id: 'dec-4',
        decision: 'Set product launch deadline before Friday, February 27.',
        timestampRef: '02:08',
      },
    ],
    actionItems: [
      {
        id: 'act-1',
        task: 'Finalize IndexedDB schema and run load tests',
        owner: 'Marcus Vance',
        deadline: 'February 12, 2026',
        completed: false,
        timestampRef: '02:38',
        priority: 'high',
      },
      {
        id: 'act-2',
        task: 'Prepare launch announcement and multilingual landing assets',
        owner: 'Priya Nair',
        deadline: 'February 20, 2026',
        completed: false,
        timestampRef: '03:10',
        priority: 'high',
      },
      {
        id: 'act-3',
        task: 'Send updated Q1 AI inference cost model to Elena',
        owner: 'Lukas Weber',
        deadline: 'Wednesday, January 21, 2026',
        completed: false,
        timestampRef: '03:42',
        priority: 'medium',
      },
      {
        id: 'act-4',
        task: 'Schedule follow-up with Legal on Swiss/EU data residency',
        owner: 'Lukas Weber',
        deadline: 'Next week (January 2026)',
        completed: false,
        timestampRef: '03:42',
        priority: 'medium',
      },
    ],
    responsiblePersons: ['Marcus Vance', 'Priya Nair', 'Lukas Weber'],
    deadlines: [
      'Wednesday, January 21, 2026 (Cost model)',
      'February 12, 2026 (IndexedDB load tests)',
      'February 20, 2026 (Launch assets)',
      'Before Friday, February 27, 2026 (Product launch)',
    ],
    unresolvedQuestions: [
      {
        id: 'uq-1',
        question: 'Should we enforce a strict 100-meeting local storage cap or let users configure retention days?',
        raisedBy: 'Marcus Vance',
        timestampRef: '02:38',
      },
      {
        id: 'uq-2',
        question: 'Do enterprise users in Switzerland require on-premise deployment or EU data residency?',
        raisedBy: 'Priya Nair',
        timestampRef: '03:10',
      },
    ],
    followUpRecommendations: [
      'Run a quick UX poll on configurable retention days vs. fixed local storage cap before February 5.',
      'Obtain written Legal guidance on Swiss/EU data residency prior to enterprise tier pricing.',
    ],
    generatedAt: '2026-01-15T10:40:00.000Z',
    providerUsed: 'demo',
  },
  translations: {
    bn: {
      languageCode: 'bn',
      tone: 'business_professional',
      updatedAt: '2026-01-15T10:41:00.000Z',
      segments: {
        'seg-1': {
          segmentId: 'seg-1',
          translatedText: 'Q1 প্রোডাক্ট স্ট্র্যাটেজি আলোচনায় যোগ দেওয়ার জন্য সবাইকে ধন্যবাদ। আজ আমাদের মূল লক্ষ্য হল Q1 রোডম্যাপ চূড়ান্ত করা, ইঞ্জিনিয়ারিং বাজেট নির্ধারণ করা এবং লঞ্চের সময়সীমা চূড়ান্ত করা।',
          providerUsed: 'demo',
        },
        'seg-2': {
          segmentId: 'seg-2',
          translatedText: 'ইঞ্জিনিয়ারিংয়ের দিক থেকে রিয়েল-টাইম বহুভাষিক ক্যাপশনিং পাইপলাইন ৮০% সম্পন্ন হয়েছে। তবে লঞ্চের আগে আমাদের অফলাইন IndexedDB সিঙ্ক অথবা Salesforce CRM এক্সপোর্টের মধ্যে একটিকে অগ্রাধিকার দিতে হবে।',
          providerUsed: 'demo',
        },
        'seg-3': {
          segmentId: 'seg-3',
          translatedText: 'গ্রাহক সাক্ষাৎকার থেকে দেখা গেছে যে ৭২% আন্তর্জাতিক দল নির্ভরযোগ্য অফলাইন মিটিং ইতিহাস এবং দ্রুত PDF/Markdown এক্সপোর্টকে সবচেয়ে বেশি গুরুত্ব দেয়। Salesforce ইন্টিগ্রেশন Q2 পর্যন্ত অপেক্ষা করতে পারে।',
          providerUsed: 'demo',
        },
        'seg-4': {
          segmentId: 'seg-4',
          translatedText: 'চলুন বাজেট দেখা যাক। Q1-এ AI ইনফারেন্স এবং ক্লাউড পরিকাঠামোর জন্য আমাদের $45,000 বরাদ্দ রয়েছে। ছোট ট্রান্সক্রিপ্ট ছোট মডেলে এবং সারাংশ বড় মডেলে পাঠালে আমরা বাজেটের ১৮% নিচে থাকতে পারব।',
          providerUsed: 'demo',
        },
        'seg-5': {
          segmentId: 'seg-5',
          translatedText: 'একমত। আমরা v1-এর জন্য অফলাইন IndexedDB সিঙ্ক এবং এক্সপোর্ট ফরম্যাটকে অগ্রাধিকার দেব এবং Salesforce CRM ইন্টিগ্রেশন Q2-তে রাখব। আমাদের শুক্রবার, ২৭ ফেব্রুয়ারির আগে প্রোডাক্ট লঞ্চ সম্পন্ন করতে হবে।',
          providerUsed: 'demo',
        },
        'seg-6': {
          segmentId: 'seg-6',
          translatedText: 'আমি ১২ ফেব্রুয়ারির মধ্যে IndexedDB স্কিমা চূড়ান্ত করব এবং লোড টেস্ট চালাব। একটি অমীমাংসিত প্রশ্ন: আমরা কি ১০০-মিটিং লোকাল স্টোরেজ সীমা রাখব নাকি ব্যবহারকারীদের রিটেনশন দিন নির্ধারণের সুযোগ দেব?',
          providerUsed: 'demo',
        },
        'seg-7': {
          segmentId: 'seg-7',
          translatedText: 'আমি ২০ ফেব্রুয়ারির মধ্যে লঞ্চ ঘোষণা এবং বহুভাষিক ল্যান্ডিং অ্যাসেট প্রস্তুত করব। এছাড়াও, সুইজারল্যান্ডের এন্টারপ্রাইজ ব্যবহারকারীদের অন-প্রিমিস ডিপ্লয়মেন্ট নাকি EU ডেটা রেসিডেন্সি প্রয়োজন তা নিয়ে আইনি অনুমোদন দরকার।',
          providerUsed: 'demo',
        },
        'seg-8': {
          segmentId: 'seg-8',
          translatedText: 'আমি বুধবার, ২১ জানুয়ারির মধ্যে Elena-কে আপডেট করা Q1 AI ইনফারেন্স খরচ মডেল পাঠাব এবং আগামী সপ্তাহে লিগ্যাল টিমের সাথে ফলো-আপ নির্ধারণ করব।',
          providerUsed: 'demo',
        },
      },
      notes: {
        executiveSummary:
          'দলটি Q1 প্রোডাক্ট রোডম্যাপে একমত হয়েছে, যেখানে Q2-তে স্থগিত করা Salesforce CRM ইন্টিগ্রেশনের চেয়ে নির্ভরযোগ্য অফলাইন IndexedDB মিটিং ইতিহাস এবং PDF/Markdown এক্সপোর্টকে অগ্রাধিকার দেওয়া হয়েছে। Q1 AI/ক্লাউড বাজেট $45,000 এবং লঞ্চের সময়সীমা ২৭ ফেব্রুয়ারির আগে নির্ধারিত হয়েছে।',
        meetingObjective: 'Q1 প্রোডাক্ট রোডম্যাপ চূড়ান্ত করা, ফিচার অগ্রাধিকার নির্ধারণ, বাজেট সমন্বয় এবং লঞ্চের সময়সীমা নিশ্চিত করা।',
        decisionsMade: [
          'Q1 v1 লঞ্চের জন্য অফলাইন IndexedDB সিঙ্ক এবং PDF/Markdown/TXT এক্সপোর্টকে অগ্রাধিকার দেওয়া হয়েছে।',
          'Salesforce CRM ইন্টিগ্রেশন Q2 পর্যন্ত স্থগিত করা হয়েছে।',
          '$45,000 Q1 বাজেটের মধ্যে টায়ার্ড AI মডেল রাউটিং গ্রহণ করা হয়েছে।',
          'শুক্রবার, ২৭ ফেব্রুয়ারির আগে প্রোডাক্ট লঞ্চের সময়সীমা নির্ধারণ করা হয়েছে।',
        ],
        actionItems: [
          'Marcus Vance: ১২ ফেব্রুয়ারির মধ্যে IndexedDB স্কিমা চূড়ান্ত এবং লোড টেস্ট সম্পন্ন করা।',
          'Priya Nair: ২০ ফেব্রুয়ারির মধ্যে লঞ্চ ঘোষণা ও বহুভাষিক অ্যাসেট তৈরি করা।',
          'Lukas Weber: ২১ জানুয়ারির মধ্যে আপডেট করা AI খরচ মডেল পাঠানো এবং লিগ্যাল ফলো-আপ নির্ধারণ করা।',
        ],
        keyTakeaways: [
          '৭২% আন্তর্জাতিক দল অফলাইন ইতিহাস এবং দ্রুত এক্সপোর্টকে অগ্রাধিকার দেয়।',
          'টায়ার্ড মডেল রাউটিং Q1 AI খরচ প্রায় ১৮% কমিয়ে দেবে।',
        ],
        providerUsed: 'demo',
      },
    },
    'de-DE': {
      languageCode: 'de-DE',
      tone: 'business_professional',
      updatedAt: '2026-01-15T10:41:00.000Z',
      segments: {
        'seg-1': {
          segmentId: 'seg-1',
          translatedText: 'Vielen Dank an alle für die Teilnahme an der Q1-Produktstrategiebesprechung. Unser Hauptziel heute ist es, die Q1-Roadmap zu finalisieren, das Engineering-Budget abzustimmen und den Launch-Termin festzulegen.',
          providerUsed: 'demo',
        },
        'seg-2': {
          segmentId: 'seg-2',
          translatedText: 'Aus Sicht des Engineerings ist die Echtzeit-Pipeline für mehrsprachige Untertitel zu 80 % fertig. Vor dem Launch müssen wir jedoch entweder die Offline-IndexedDB-Synchronisierung oder den Salesforce-CRM-Export priorisieren.',
          providerUsed: 'demo',
        },
        'seg-3': {
          segmentId: 'seg-3',
          translatedText: 'Kundeninterviews zeigen, dass 72 % der internationalen Teams vor allem Wert auf eine zuverlässige Offline-Meeting-Historie und schnelle PDF-/Markdown-Exporte legen. Die Salesforce-Integration kann bis Q2 warten.',
          providerUsed: 'demo',
        },
        'seg-4': {
          segmentId: 'seg-4',
          translatedText: 'Schauen wir auf das Budget. Für KI-Inferenz und Cloud-Infrastruktur stehen im Q1 45.000 $ zur Verfügung. Wenn wir kurze Transkripte an kleinere Modelle leiten und größere Modelle für Zusammenfassungen nutzen, bleiben wir 18 % unter Budget.',
          providerUsed: 'demo',
        },
        'seg-5': {
          segmentId: 'seg-5',
          translatedText: 'Einverstanden. Wir priorisieren die Offline-IndexedDB-Synchronisierung und Exportformate für v1 und verschieben Salesforce auf Q2. Wir müssen die Produkteinführung vor Freitag, dem 27. Februar, abschließen.',
          providerUsed: 'demo',
        },
        'seg-6': {
          segmentId: 'seg-6',
          translatedText: 'Ich werde das IndexedDB-Schema bis zum 12. Februar finalisieren und Lasttests durchführen. Eine offene Frage: Sollen wir ein festes Limit von 100 Meetings setzen oder Nutzer die Aufbewahrungsdauer konfigurieren lassen?',
          providerUsed: 'demo',
        },
        'seg-7': {
          segmentId: 'seg-7',
          translatedText: 'Ich werde die Launch-Ankündigung und mehrsprachige Landing-Assets bis zum 20. Februar vorbereiten. Außerdem benötigen wir eine rechtliche Freigabe, ob Unternehmenskunden in der Schweiz On-Premise oder EU-Datenresidenz benötigen.',
          providerUsed: 'demo',
        },
        'seg-8': {
          segmentId: 'seg-8',
          translatedText: 'Ich sende das aktualisierte Q1-KI-Kostenmodell bis Mittwoch, den 21. Januar, an Elena und plane nächste Woche ein Follow-up mit der Rechtsabteilung.',
          providerUsed: 'demo',
        },
      },
      notes: {
        executiveSummary:
          'Das Team hat sich auf die Q1-Roadmap geeinigt und priorisiert Offline-IndexedDB-Historie sowie PDF-/Markdown-Exporte gegenüber der auf Q2 verschobenen Salesforce-Integration. Das KI-Budget liegt bei 45.000 $ (18 % Puffer durch gestaffeltes Routing). Launch-Termin ist vor Freitag, dem 27. Februar.',
        meetingObjective: 'Finalisierung der Q1-Roadmap, Priorisierung der Launch-Features, Budgetabstimmung und Festlegung des Launch-Termins.',
        decisionsMade: [
          'Offline-IndexedDB-Sync und PDF/Markdown/TXT-Exporte für Q1 v1 priorisiert.',
          'Salesforce-CRM-Integration auf Q2 verschoben.',
          'Gestaffeltes KI-Modell-Routing innerhalb des 45.000-$-Budgets beschlossen.',
          'Produkteinführung vor Freitag, dem 27. Februar, festgelegt.',
        ],
        actionItems: [
          'Marcus Vance: IndexedDB-Schema finalisieren und Lasttests bis 12. Februar durchführen.',
          'Priya Nair: Launch-Ankündigung und mehrsprachige Assets bis 20. Februar erstellen.',
          'Lukas Weber: Aktualisiertes KI-Kostenmodell bis 21. Januar an Elena senden und Legal-Termin planen.',
        ],
        keyTakeaways: [
          '72 % der internationalen Teams priorisieren Offline-Historie und schnelle Exporte.',
          'Gestaffeltes KI-Routing spart voraussichtlich 18 % des Q1-Budgets.',
        ],
        providerUsed: 'demo',
      },
    },
    hi: {
      languageCode: 'hi',
      tone: 'business_professional',
      updatedAt: '2026-01-15T10:41:00.000Z',
      segments: {
        'seg-1': {
          segmentId: 'seg-1',
          translatedText: 'Q1 प्रोडक्ट स्ट्रैटेजी चर्चा में शामिल होने के लिए सभी का धन्यवाद। आज हमारा मुख्य लक्ष्य Q1 रोडमैप को अंतिम रूप देना, इंजीनियरिंग बजट तय करना और लॉन्च की समयसीमा पक्की करना है।',
          providerUsed: 'demo',
        },
        'seg-2': {
          segmentId: 'seg-2',
          translatedText: 'इंजीनियरिंग की ओर से, रीयल-टाइम बहुभाषी कैप्शनिंग पाइपलाइन 80% पूरी हो चुकी है। हालांकि, लॉन्च से पहले हमें ऑफलाइन IndexedDB सिंक या Salesforce CRM एक्सपोर्ट में से किसी एक को प्राथमिकता देनी होगी।',
          providerUsed: 'demo',
        },
        'seg-3': {
          segmentId: 'seg-3',
          translatedText: 'ग्राहक साक्षात्कारों से पता चलता है कि 72% अंतरराष्ट्रीय टीमें विश्वसनीय ऑफलाइन मीटिंग हिस्ट्री और तेज़ PDF/Markdown एक्सपोर्ट को सबसे अधिक महत्व देती हैं। Salesforce इंटीग्रेशन Q2 तक रुक सकता है।',
          providerUsed: 'demo',
        },
        'seg-4': {
          segmentId: 'seg-4',
          translatedText: 'आइए बजट पर नज़र डालते हैं। Q1 में AI इंफरेंस और क्लाउड इंफ्रास्ट्रक्चर के लिए $45,000 आवंटित हैं। यदि हम छोटे ट्रांसक्रिप्ट छोटे मॉडल पर और सारांश बड़े मॉडल पर चलाएं, तो हम बजट से 18% कम खर्च करेंगे।',
          providerUsed: 'demo',
        },
        'seg-5': {
          segmentId: 'seg-5',
          translatedText: 'सहमत। हम v1 के लिए ऑफलाइन IndexedDB सिंक और एक्सपोर्ट फॉर्मेट को प्राथमिकता देंगे और Salesforce CRM को Q2 में रखेंगे। हमें शुक्रवार, 27 फरवरी से पहले प्रोडक्ट लॉन्च पूरा करना होगा।',
          providerUsed: 'demo',
        },
        'seg-6': {
          segmentId: 'seg-6',
          translatedText: 'मैं 12 फरवरी तक IndexedDB स्कीमा को अंतिम रूप दूंगा और लोड टेस्ट चलाऊंगा। एक खुला प्रश्न: क्या हमें 100-मीटिंग की स्थानीय सीमा रखनी चाहिए या उपयोगकर्ताओं को रिटेंशन दिन चुनने देना चाहिए?',
          providerUsed: 'demo',
        },
        'seg-7': {
          segmentId: 'seg-7',
          translatedText: 'मैं 20 फरवरी तक लॉन्च घोषणा और बहुभाषी लैंडिंग एसेट्स तैयार कर लूंगी। साथ ही, हमें कानूनी स्वीकृति चाहिए कि स्विट्ज़रलैंड के एंटरप्राइज़ उपयोगकर्ताओं को ऑन-प्रिमाइस या EU डेटा रेजिडेंसी की आवश्यकता है या नहीं।',
          providerUsed: 'demo',
        },
        'seg-8': {
          segmentId: 'seg-8',
          translatedText: 'मैं बुधवार, 21 जनवरी तक Elena को अपडेटेड Q1 AI लागत मॉडल भेज दूंगा और अगले सप्ताह लीगल टीम के साथ फॉलो-अप शेड्यूल करूंगा।',
          providerUsed: 'demo',
        },
      },
      notes: {
        executiveSummary:
          'टीम ने Q1 रोडमैप पर सहमति जताई, जिसमें Salesforce CRM (Q2 के लिए स्थगित) के बजाय ऑफलाइन IndexedDB हिस्ट्री और PDF/Markdown एक्सपोर्ट को प्राथमिकता दी गई है। $45,000 के Q1 बजट में टियर्ड मॉडल रूटिंग से 18% बचत होगी। लॉन्च की समयसीमा 27 फरवरी से पहले तय है।',
        meetingObjective: 'Q1 रोडमैप को अंतिम रूप देना, फीचर प्राथमिकता तय करना, बजट समन्वय और लॉन्च तिथि पक्की करना।',
        decisionsMade: [
          'Q1 v1 के लिए ऑफलाइन IndexedDB सिंक और PDF/Markdown/TXT एक्सपोर्ट को प्राथमिकता।',
          'Salesforce CRM इंटीग्रेशन को Q2 तक स्थगित किया गया।',
          '$45,000 बजट के भीतर टियर्ड AI मॉडल रूटिंग अपनाई गई।',
          'शुक्रवार, 27 फरवरी से पहले प्रोडक्ट लॉन्च तय किया गया।',
        ],
        actionItems: [
          'Marcus Vance: 12 फरवरी तक IndexedDB स्कीमा और लोड टेस्ट पूरा करना।',
          'Priya Nair: 20 फरवरी तक लॉन्च घोषणा और बहुभाषी एसेट्स तैयार करना।',
          'Lukas Weber: 21 जनवरी तक अपडेटेड AI लागत मॉडल भेजना और लीगल फॉलो-अप तय करना।',
        ],
        keyTakeaways: [
          '72% अंतरराष्ट्रीय टीमें ऑफलाइन हिस्ट्री और तेज़ एक्सपोर्ट चाहती हैं।',
          'टियर्ड मॉडल रूटिंग से Q1 AI खर्च में 18% की कमी आएगी।',
        ],
        providerUsed: 'demo',
      },
    },
    gd: {
      languageCode: 'gd',
      tone: 'business_professional',
      updatedAt: '2026-01-15T10:41:00.000Z',
      segments: {
        'seg-1': {
          segmentId: 'seg-1',
          translatedText: 'Mòran taing dhuibh uile airson a thighinn gu còmhradh Ro-innleachd Bathar Q1. Is e ar prìomh amas an-diugh clàr-rathaid Q1 a chrìochnachadh, aontachadh air a’ bhuidseat innleadaireachd, agus ceann-latha an fhoillseachaidh a shuidheachadh.',
          providerUsed: 'demo',
          isFallback: true,
          warning: 'Demo dataset preview for Scottish Gaelic (Gàidhlig). Live requests route via configured fallback provider if primary lacks support.',
        },
        'seg-5': {
          segmentId: 'seg-5',
          translatedText: 'Aontaichte. Bheir sinn prìomhachas do shioncronachadh IndexedDB far-loidhne agus cruthan às-phortaich airson v1. Feumaidh sinn foillseachadh a’ bhathair a chrìochnachadh ro Dihaoine, 27 Gearran.',
          providerUsed: 'demo',
          isFallback: true,
        },
      },
    },
  },
};
