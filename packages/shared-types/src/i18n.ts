import type { LanguageCode, TrilingualText } from './types';

export const UI_DICTIONARY = {
  appName: { om: 'UrjiiKids', am: 'ኡርጂ ኪድስ', en: 'UrjiiKids' },
  welcomeTitle: {
    om: 'Baga Nagaan Dhufte!',
    am: 'እንኳን ደህና መጡ!',
    en: 'Welcome Explorer!',
  },
  chooseProfile: {
    om: 'Suuraa kee filadhu',
    am: 'ምስልህን ምረጥ',
    en: 'Tap your avatar to play',
  },
  starsLabel: { om: 'Urjiiwwan', am: 'ኮከቦች', en: 'Stars' },
  streakLabel: { om: 'Guyyaa Walitti Fufaa', am: 'ተከታታይ ቀናት', en: 'Day Streak' },
  tryAgainPrompt: {
    om: "Irra deebi'ii yaali!",
    am: 'እንደገና ሞክር!',
    en: 'Try again!',
  },
  greatJobPrompt: {
    om: 'Baay’ee gaarii! Urjii argatte!',
    am: 'ጎበዝ! ኮከብ አግኝተሃል!',
    en: 'Awesome! You earned stars!',
  },
  restingTitle: {
    om: 'Urjiin amma boqochuu barbaaddi',
    am: 'ኡርጂ አሁን እረፍት እያደረገች ነው',
    en: 'Urjii is resting until tomorrow',
  },
  restingSubtitle: {
    om: 'Yeroon taphaa har’aa xumurameera. Boru wal argina!',
    am: 'የዛሬው የጨዋታ ጊዜ አልቋል። ነገ እንገናኝ!',
    en: "Today's learning time is complete. See you tomorrow!",
  },
  parentGateTitle: {
    om: 'Balbala Maatii',
    am: 'የወላጅ መግቢያ',
    en: 'Parents Only',
  },
  modules: {
    tracing: { om: 'Qubee & Barreessuu', am: 'ፊደል መጻፍ', en: 'Letter Tracing' },
    writingBoard: { om: 'Gabatee Barreessuu', am: 'የቤት ሥራ መጻፊያ', en: 'Writing Board' },
    arithmetic: { om: 'Herrega & Lakkoofsa', am: 'ቁጥር እና ሂሳብ', en: 'Math & Counting' },
    miniGames: { om: 'Tapha Sammuu', am: 'የአእምሮ ጨዋታዎች', en: 'Phonics Games' },
    sceneExplorer: { om: 'Naannoo Keenya', am: 'አካባቢያችንን እንወቅ', en: 'Scene Explorer' },
    readingAi: { om: 'Dubbisuu & AI', am: 'ንባብ እና AI', en: 'AI Reading Ladder' },
    speakingCoach: { om: 'Dubbachuu & Nagaa', am: 'ንግግር እና ሰላምታ AI', en: 'AI Speaking Coach' },
    listeningLab: { om: 'Dhaggeeffannaa & Yaadannoo', am: 'ማዳመጥ እና ማስታወስ', en: 'Listening & Memory' },
    stemLabs: { om: 'Saayinsii & Humna', am: 'ሳይንስ እና ቴክኖሎጂ', en: 'Ethiopian STEM Labs' },
    blockCoding: { om: 'Koodii Daandii', am: 'የኮዲንግ ጨዋታ', en: 'Block Coding' },
  },
  tiers: {
    EXPLORER_4_6: { om: 'Qorataa (4–6)', am: 'አሳሽ (4–6)', en: 'Explorer (4–6)' },
    BUILDER_7_9: { om: 'Ijaaraa (7–9)', am: 'ገንቢ (7–9)', en: 'Builder (7–9)' },
    INNOVATOR_10_12: { om: 'Kalaqaa (10–12)', am: 'ፈጣሪ (10–12)', en: 'Innovator (10–12)' },
  },
  codingBlocks: {
    MOVE_FORWARD: {
      om: 'Tarkaanfii fuulduratti deemi',
      am: '1 እርምጃ ወደፊት ሂድ',
      en: 'Move forward',
    },
    TURN_RIGHT: { om: 'Gara mirgaatti gori', am: 'ወደ ቀኝ ታጠፍ', en: 'Turn right' },
    TURN_LEFT: { om: 'Gara bitaatti gori', am: 'ወደ ግራ ታጠፍ', en: 'Turn left' },
    REPEAT_2: { om: "Irra deddeebi'i (2)", am: 'ድገም (2)', en: 'Repeat (2)' },
    REPEAT_3: { om: "Irra deddeebi'i (3)", am: 'ድገም (3)', en: 'Repeat (3)' },
    IF_ROCK_JUMP: {
      om: 'Yoo dhagaa argite -> Utaali',
      am: 'ድንጋይ ካየህ -> ዝለል',
      en: 'If rock ahead -> Jump',
    },
  },
} as const;

export function pickLang(text: TrilingualText, lang: LanguageCode): string {
  switch (lang) {
    case 'OM':
      return text.om;
    case 'AM':
      return text.am;
    case 'EN':
      return text.en;
  }
}

