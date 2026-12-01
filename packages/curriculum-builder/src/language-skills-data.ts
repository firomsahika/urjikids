import type { TrilingualText } from '@urjiikids/shared-types';

export type WritingStage = 'LETTERS_NUMBERS' | 'NUMBERS' | 'SIMPLE_WORDS' | 'SENTENCES';

export interface WritingBoardItem {
  id: string;
  stage: WritingStage;
  modelText: TrilingualText;
  hint: TrilingualText;
  minStrokes: number;
}

export const WRITING_BOARD_ITEMS: WritingBoardItem[] = [
  {
    id: 'wb-letter-1',
    stage: 'LETTERS_NUMBERS',
    modelText: { om: 'Dh', am: 'ሀ', en: 'A' },
    hint: {
      om: 'Gabatee irraa ilaaliitii ofii kee barreessi!',
      am: 'ከላይ ያለውን ፊደል አይተህ በራስህ ጻፍ!',
      en: 'Look at the board above and write it yourself!',
    },
    minStrokes: 1,
  },
  {
    id: 'wb-number-1',
    stage: 'NUMBERS',
    modelText: { om: '1', am: '1', en: '1' },
    hint: {
      om: 'Lakkoofsa 1 (Tokko) sarara irra barreessi.',
      am: 'ቁጥር 1 (አንድ) በመስመሩ ላይ ጻፍ።',
      en: 'Write number 1 (One) neatly on the line.',
    },
    minStrokes: 1,
  },
  {
    id: 'wb-number-2',
    stage: 'NUMBERS',
    modelText: { om: '2', am: '2', en: '2' },
    hint: {
      om: 'Lakkoofsa 2 (Lama) barreessi.',
      am: 'ቁጥር 2 (ሁለት) ጻፍ።',
      en: 'Write number 2 (Two) smoothly.',
    },
    minStrokes: 1,
  },
  {
    id: 'wb-number-3',
    stage: 'NUMBERS',
    modelText: { om: '3', am: '3', en: '3' },
    hint: {
      om: 'Lakkoofsa 3 (Sadii) barreessi.',
      am: 'ቁጥር 3 (ሦስት) ጻፍ።',
      en: 'Write number 3 (Three) on the paper.',
    },
    minStrokes: 1,
  },
  {
    id: 'wb-number-4',
    stage: 'NUMBERS',
    modelText: { om: '4', am: '4', en: '4' },
    hint: {
      om: 'Lakkoofsa 4 (Afur) barreessi.',
      am: 'ቁጥር 4 (አራት) ጻፍ።',
      en: 'Write number 4 (Four) neatly.',
    },
    minStrokes: 2,
  },
  {
    id: 'wb-number-5',
    stage: 'NUMBERS',
    modelText: { om: '5', am: '5', en: '5' },
    hint: {
      om: 'Lakkoofsa 5 (Shan) barreessi.',
      am: 'ቁጥር 5 (አምስት) ጻፍ።',
      en: 'Write number 5 (Five) on the line.',
    },
    minStrokes: 1,
  },
  {
    id: 'wb-number-7',
    stage: 'NUMBERS',
    modelText: { om: '7', am: '7', en: '7' },
    hint: {
      om: 'Lakkoofsa 7 (Torba) sarara irra barreessi.',
      am: 'ቁጥር 7 (ሰባት) በመስመሩ ላይ ጻፍ።',
      en: 'Write number 7 (Seven) neatly on the line.',
    },
    minStrokes: 1,
  },
  {
    id: 'wb-word-1',
    stage: 'SIMPLE_WORDS',
    modelText: { om: 'Buna', am: 'ቡና', en: 'Sun' },
    hint: {
      om: 'Jechicha qubee qubeen addaan baasii barreessi.',
      am: 'ቃሉን ፊደል በፊደል አይተህ ጻፍ።',
      en: 'Copy each letter of the word onto the lined pad.',
    },
    minStrokes: 3,
  },
  {
    id: 'wb-word-2',
    stage: 'SIMPLE_WORDS',
    modelText: { om: 'Mana', am: 'ቤት', en: 'Star' },
    hint: {
      om: 'Qubeewwan hunda sarara gadii irra kaa’i.',
      am: 'ፊደላቱን በመስመሩ ላይ አስተካክለህ ጻፍ።',
      en: 'Keep all letters aligned on the baseline.',
    },
    minStrokes: 3,
  },
  {
    id: 'wb-sentence-1',
    stage: 'SENTENCES',
    modelText: {
      om: 'Ani barataa dha.',
      am: 'እኔ ተማሪ ነኝ።',
      en: 'I love learning.',
    },
    hint: {
      om: 'Hima guutuu iddoo duwwaa jidduutti dhiisii barreessi.',
      am: 'ሙሉውን ዓረፍተ ነገር ክፍተት እየሰጠህ ጻፍ።',
      en: 'Write the full sentence with neat spaces between words.',
    },
    minStrokes: 5,
  },
];

export type ReadingStage = 'LETTERS' | 'WORDS' | 'SENTENCES';

export interface ReadingLadderItem {
  id: string;
  stage: ReadingStage;
  tokens: {
    om: string[];
    am: string[];
    en: string[];
  };
  phoneticHint: TrilingualText;
}

export const READING_LADDER_ITEMS: ReadingLadderItem[] = [
  {
    id: 'rl-letters',
    stage: 'LETTERS',
    tokens: {
      om: ['A', 'B', 'Dh', 'Ny', 'Ch'],
      am: ['ሀ', 'ለ', 'ሐ', 'መ', 'ሠ'],
      en: ['A', 'B', 'C', 'D', 'E'],
    },
    phoneticHint: {
      om: 'Aa • Baa • Dhaa • Nyaa • Chaa',
      am: 'Ha • Le • Ha • Me • Se',
      en: 'Eh • Bee • See • Dee • Ee',
    },
  },
  {
    id: 'rl-words',
    stage: 'WORDS',
    tokens: {
      om: ['Leenca', 'Buna', 'Urjii', 'Bishaan'],
      am: ['አንበሳ', 'ቡና', 'ኮከብ', 'ውሃ'],
      en: ['Lion', 'Coffee', 'Star', 'Water'],
    },
    phoneticHint: {
      om: 'Leen-ca • Bu-na • Ur-jii • Bi-shaan',
      am: 'An-be-sa • Bu-na • Ko-keb • Wi-ha',
      en: 'Lai-un • Koh-fee • Star • Wah-ter',
    },
  },
  {
    id: 'rl-sentences',
    stage: 'SENTENCES',
    tokens: {
      om: ['Urjiin', 'ganama', 'kaatee', 'kitaaba', 'dubbiste.'],
      am: ['ኡርጂ', 'ጠዋት', 'ተነስታ', 'መጽሐፍ', 'አነበበች።'],
      en: ['Urjii', 'woke', 'up', 'and', 'read', 'a', 'book.'],
    },
    phoneticHint: {
      om: 'Ur-jiin ga-na-ma kaa-tee ki-taa-ba dub-bis-te',
      am: 'Ur-ji te-wat te-nes-ta mets-haf a-ne-be-bech',
      en: 'Er-jee wohk up and red uh buk',
    },
  },
];

export interface SpeakingDialogueTurn {
  id: string;
  level: 'GREETINGS' | 'INTRODUCTIONS' | 'EVERYDAY';
  aiPrompt: TrilingualText;
  expectedReply: TrilingualText;
  aiFeedbackCorrect: TrilingualText;
  aiCorrectionTip: TrilingualText;
}

export const SPEAKING_DIALOGUES: SpeakingDialogueTurn[] = [
  {
    id: 'spk-greet-1',
    level: 'GREETINGS',
    aiPrompt: {
      om: 'Akkam jirta? Ani Urjii dha!',
      am: 'ሰላም ነህ? እኔ ኡርጂ ነኝ!',
      en: 'Hello friend! How are you today?',
    },
    expectedReply: {
      om: 'Nagaa koo ti, galatoomi!',
      am: 'ደህና ነኝ፣ አመሰግናለሁ!',
      en: 'I am fine, thank you!',
    },
    aiFeedbackCorrect: {
      om: 'Baay’ee gaarii! Sagalee kee baay’ee qulqulluu dha!',
      am: 'ጎበዝ! አነጋገርህ በጣም ግልጽ እና ቆንጆ ነው!',
      en: 'Awesome! Your pronunciation is super clear!',
    },
    aiCorrectionTip: {
      om: 'Suuta jedhii: "Na-gaa koo ti, ga-la-too-mi" jedhi.',
      am: 'ቀስ ብለህ በል: "ደህ-ና ነኝ፣ አ-መ-ሰግ-ና-ለሁ"',
      en: 'Try saying slowly: "I am fine, thank you!"',
    },
  },
  {
    id: 'spk-intro-1',
    level: 'INTRODUCTIONS',
    aiPrompt: {
      om: 'Maqaan kee eenyu?',
      am: 'ስምህ ማን ነው?',
      en: 'What is your name?',
    },
    expectedReply: {
      om: 'Maqaan koo Bontuu dha.',
      am: 'ስሜ ዳዊት ነው።',
      en: 'My name is Urjii Explorer.',
    },
    aiFeedbackCorrect: {
      om: 'Galatoomi! Maqaa bareedaa qabda!',
      am: 'አመሰግናለሁ! ቆንጆ ስም ነው!',
      en: 'Great speaking! You introduced yourself like a pro!',
    },
    aiCorrectionTip: {
      om: 'Akkas jedhi: "Ma-qaan koo ... dha"',
      am: 'እንዲህ በል: "ስ-ሜ ... ነው"',
      en: 'Start with: "My name is ..."',
    },
  },
  {
    id: 'spk-everyday-1',
    level: 'EVERYDAY',
    aiPrompt: {
      om: 'Har’a maal barachuu barbaadda?',
      am: 'ዛሬ ምን መማር ትፈልጋለህ?',
      en: 'What would you like to learn today?',
    },
    expectedReply: {
      om: 'Ani Afaan Oromo fi Saayinsii barachuun barbaada.',
      am: 'እኔ አማርኛ እና ሳይንስ መማር እፈልጋለሁ።',
      en: 'I want to learn science and coding.',
    },
    aiFeedbackCorrect: {
      om: 'Kaka’umsa gaarii! Waliin haa barannu!',
      am: 'በጣም ጥሩ ፍላጎት ነው! አብረን እንማር!',
      en: 'Fantastic! Let us explore together!',
    },
    aiCorrectionTip: {
      om: '"Ani ... barachuun barbaada" jedhii yaali.',
      am: '"እኔ ... መማር እፈልጋለሁ" ብለህ ሞክር።',
      en: 'Try: "I want to learn ..."',
    },
  },
];

export interface ListeningMemoryItem {
  id: string;
  title: TrilingualText;
  spokenAudioScript: TrilingualText;
  question: TrilingualText;
  sequenceAnswer: Array<{ id: string; emoji: string; label: TrilingualText }>;
  distractor: { id: string; emoji: string; label: TrilingualText };
}

export const LISTENING_MEMORY_ITEMS: ListeningMemoryItem[] = [
  {
    id: 'lm-seq-1',
    title: {
      om: 'Dhaggeeffadhuu Yaadadhu (Tartiiba)',
      am: 'አዳምጠህ አስታውስ (ቅደም ተከተል)',
      en: 'Listen & Memorize Sequence',
    },
    spokenAudioScript: {
      om: 'Tokko: Maangoo. Lama: Leenca. Sadii: Urjii.',
      am: 'አንድ: ማንጎ። ሁለት: አንበሳ። ሶስት: ኮከብ።',
      en: 'First: Mango. Second: Lion. Third: Star.',
    },
    question: {
      om: 'Tartiiba dhageesseen tuqi!',
      am: 'በሰማኸው ቅደም ተከተል መሰረት ንካ!',
      en: 'Tap the 3 cards in the exact order you heard!',
    },
    sequenceAnswer: [
      { id: 'mango', emoji: '🥭', label: { om: 'Maangoo', am: 'ማንጎ', en: 'Mango' } },
      { id: 'lion', emoji: '🦁', label: { om: 'Leenca', am: 'አንበሳ', en: 'Lion' } },
      { id: 'star', emoji: '⭐', label: { om: 'Urjii', am: 'ኮከብ', en: 'Star' } },
    ],
    distractor: { id: 'coffee', emoji: '☕', label: { om: 'Buna', am: 'ቡና', en: 'Coffee' } },
  },
  {
    id: 'lm-seq-2',
    title: {
      om: 'Seenaa Gabaabaa Dhaggeeffadhu',
      am: 'አጭር ታሪክ አዳምጠህ አስታውስ',
      en: 'Short Story Recall',
    },
    spokenAudioScript: {
      om: 'Bontuun ganama Jabanaa fi Masoobii bishaan biratti argite.',
      am: 'ቦንቱ ጠዋት ጀበና እና መሶብ በውሃ አጠገብ አየች።',
      en: 'Bontu saw a Jebena, a Mesob, and clean Water.',
    },
    question: {
      om: 'Waan Bontuun argite tartiibaan filadhu!',
      am: 'ቦንቱ ያየቻቸውን በቅደም ተከተል ምረጥ!',
      en: 'Tap the 3 things Bontu saw in order!',
    },
    sequenceAnswer: [
      { id: 'jebena', emoji: '🫖', label: { om: 'Jabanaa', am: 'ጀበና', en: 'Jebena' } },
      { id: 'mesob', emoji: '🧺', label: { om: 'Masoobii', am: 'መሶብ', en: 'Mesob' } },
      { id: 'water', emoji: '💧', label: { om: 'Bishaan', am: 'ውሃ', en: 'Water' } },
    ],
    distractor: { id: 'wolf', emoji: '🦊', label: { om: 'Jeedala', am: 'ቀበሮ', en: 'Wolf' } },
  },
];

