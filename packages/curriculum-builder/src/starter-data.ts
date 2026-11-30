import type {
  TracingPayload,
  ArithmeticPayload,
  ReadingAloudPayload,
  BlockCodingPayload,
  QuizPuzzlePayload,
  TrilingualText,
} from '@urjiikids/shared-types';

export const TRACING_ITEMS: TracingPayload[] = [
  {
    kind: 'TRACING',
    character: 'L',
    script: 'QUBEE',
    svgPath: 'M 75 45 L 75 205 L 185 205',
    waypoints: [
      { x: 75, y: 45 },
      { x: 75, y: 125 },
      { x: 75, y: 205 },
      { x: 130, y: 205 },
      { x: 185, y: 205 },
    ],
    exampleWord: { om: 'Leenca', am: 'አንበሳ', en: 'Lion' },
    exampleEmoji: '🦁',
  },
  {
    kind: 'TRACING',
    character: 'Dh',
    script: 'QUBEE',
    svgPath: 'M 55 45 L 55 205 M 55 45 Q 145 45 145 125 Q 145 205 55 205 M 175 45 L 175 205 M 175 135 Q 225 110 225 205',
    waypoints: [
      { x: 55, y: 45 },
      { x: 55, y: 205 },
      { x: 145, y: 125 },
      { x: 175, y: 45 },
      { x: 225, y: 205 },
    ],
    exampleWord: { om: 'Dhadhaa', am: 'ቅቤ', en: 'Butter' },
    exampleEmoji: '🧈',
  },
  {
    kind: 'TRACING',
    character: 'ሀ',
    script: 'FIDEL',
    svgPath: 'M 65 200 L 65 65 L 195 65 L 195 200',
    waypoints: [
      { x: 65, y: 200 },
      { x: 65, y: 65 },
      { x: 130, y: 65 },
      { x: 195, y: 65 },
      { x: 195, y: 200 },
    ],
    exampleWord: { om: 'Harka', am: 'ሀገር', en: 'Homeland' },
    exampleEmoji: '🇪🇹',
  },
  {
    kind: 'TRACING',
    character: 'ለ',
    script: 'FIDEL',
    svgPath: 'M 65 200 L 65 65 L 195 65 L 195 200 M 130 65 L 130 140',
    waypoints: [
      { x: 65, y: 200 },
      { x: 65, y: 65 },
      { x: 195, y: 65 },
      { x: 195, y: 200 },
      { x: 130, y: 140 },
    ],
    exampleWord: { om: 'Laga', am: 'ሌሊት', en: 'River / Night' },
    exampleEmoji: '🌊',
  },
  {
    kind: 'TRACING',
    character: 'A',
    script: 'LATIN',
    svgPath: 'M 55 205 L 130 45 L 205 205 M 82 145 L 178 145',
    waypoints: [
      { x: 55, y: 205 },
      { x: 130, y: 45 },
      { x: 205, y: 205 },
      { x: 82, y: 145 },
      { x: 178, y: 145 },
    ],
    exampleWord: { om: 'Ababoo', am: 'አበባ', en: 'Flower' },
    exampleEmoji: '🌸',
  },
];

export const ARITHMETIC_ITEMS: ArithmeticPayload[] = [
  {
    kind: 'ARITHMETIC',
    level: 1,
    operands: [3, 2],
    operator: '+',
    answer: 5,
    options: [4, 5, 6],
    itemType: 'mango',
  },
  {
    kind: 'ARITHMETIC',
    level: 2,
    operands: [8, 4],
    operator: '+',
    answer: 12,
    options: [11, 12, 14],
    itemType: 'injera',
  },
  {
    kind: 'ARITHMETIC',
    level: 2,
    operands: [9, 3],
    operator: '-',
    answer: 6,
    options: [5, 6, 7],
    itemType: 'coffee_bean',
  },
  {
    kind: 'ARITHMETIC',
    level: 3,
    operands: [3, 4],
    operator: '×',
    answer: 12,
    options: [10, 12, 16],
    itemType: 'nyala',
  },
];

export const QUIZ_ITEMS: QuizPuzzlePayload[] = [
  {
    kind: 'QUIZ_PUZZLE',
    question: {
      om: 'Kamtu meeshaa muuziqaa aadaa (Kiraar) dha?',
      am: 'የባህል የሙዚቃ መሳሪያው (ክራር) የቱ ነው?',
      en: 'Which one is the traditional Krar instrument?',
    },
    targetConcept: 'culture_krar',
    options: [
      { id: 'krar', label: { om: 'Kiraar', am: 'ክራር', en: 'Krar' }, emoji: '🪕', isCorrect: true },
      { id: 'mango', label: { om: 'Maangoo', am: 'ማንጎ', en: 'Mango' }, emoji: '🥭', isCorrect: false },
      { id: 'lion', label: { om: 'Leenca', am: 'አንበሳ', en: 'Lion' }, emoji: '🦁', isCorrect: false },
    ],
  },
  {
    kind: 'QUIZ_PUZZLE',
    question: {
      om: 'Bineensa Tulluu Baalee keessatti argamu filadhu!',
      am: 'በባሌ ተራሮች የሚገኘውን እንስሳ ምረጥ!',
      en: 'Find the Ethiopian Wolf of Bale Mountains!',
    },
    targetConcept: 'wildlife_wolf',
    options: [
      { id: 'wolf', label: { om: 'Jeedala Diimaa', am: 'ቀይ ቀበሮ', en: 'Ethiopian Wolf' }, emoji: '🦊', isCorrect: true },
      { id: 'coffee', label: { om: 'Buna', am: 'ቡና', en: 'Coffee' }, emoji: '☕', isCorrect: false },
      { id: 'star', label: { om: 'Urjii', am: 'ኮከብ', en: 'Star' }, emoji: '⭐', isCorrect: false },
    ],
  },
];

export interface SceneHotspot {
  objectKey: string;
  xPct: number;
  yPct: number;
  emoji: string;
  labels: TrilingualText;
  phonetics: TrilingualText;
}

export interface SceneEnvironment {
  slug: string;
  title: TrilingualText;
  bgGradient: [string, string];
  hotspots: SceneHotspot[];
}

export const SCENE_ENVIRONMENTS: SceneEnvironment[] = [
  {
    slug: 'ethiopian_market',
    title: {
      om: 'Gabaa Guddaa',
      am: 'የገበያ ቦታ',
      en: 'Ethiopian Open Market',
    },
    bgGradient: ['#FFF7E6', '#FFE1A8'],
    hotspots: [
      {
        objectKey: 'jebena',
        xPct: 22,
        yPct: 45,
        emoji: '🫖',
        labels: { om: 'Jabanaa', am: 'ጀበና', en: 'Jebena Coffee Pot' },
        phonetics: { om: 'Jah-bah-naa', am: 'Je-be-na', en: 'Juh-beh-nah' },
      },
      {
        objectKey: 'mango',
        xPct: 62,
        yPct: 35,
        emoji: '🥭',
        labels: { om: 'Maangoo', am: 'ማንጎ', en: 'Sweet Mango' },
        phonetics: { om: 'Maan-goo', am: 'Man-go', en: 'Mang-go' },
      },
      {
        objectKey: 'mesob',
        xPct: 48,
        yPct: 68,
        emoji: '🧺',
        labels: { om: 'Masoobii', am: 'መሶብ', en: 'Woven Mesob' },
        phonetics: { om: 'Mah-soo-bii', am: 'Me-sob', en: 'Meh-sohb' },
      },
    ],
  },
  {
    slug: 'oromia_coffee_farm',
    title: {
      om: 'Ooyiruu Buna Oromiyaa',
      am: 'የኦሮሚያ ቡና እርሻ',
      en: 'Oromia Coffee Farm',
    },
    bgGradient: ['#E8F8EC', '#BCE8C8'],
    hotspots: [
      {
        objectKey: 'coffee_cherry',
        xPct: 30,
        yPct: 40,
        emoji: '🍒',
        labels: { om: 'Buna Diimaa', am: 'ቀይ ቡና', en: 'Ripe Coffee Cherry' },
        phonetics: { om: 'Bu-na Dii-maa', am: 'Qey Bu-na', en: 'Koh-fee Cheh-ree' },
      },
      {
        objectKey: 'hornbill',
        xPct: 72,
        yPct: 28,
        emoji: '🦜',
        labels: { om: 'Simbirroo', am: 'ወፍ', en: 'Forest Hornbill' },
        phonetics: { om: 'Sim-bir-roo', am: 'Wef', en: 'Horn-bill' },
      },
    ],
  },
];

export const READING_STORIES: ReadingAloudPayload[] = [
  {
    kind: 'READING_ALOUD',
    title: {
      om: 'Urjii fi Leenca Tulluu Baalee',
      am: 'ኡርጂና የባሌ ተራራ አንበሳ',
      en: 'Urjii and the Bale Mountain Lion',
    },
    sentences: [
      {
        om: ['Urjiin', 'ganama', 'kaatee', 'buna', 'dhugde.'],
        am: ['ኡርጂ', 'ጠዋት', 'ተነስታ', 'ቡና', 'ጠጣች።'],
        en: ['Urjii', 'woke', 'up', 'early', 'to', 'explore.'],
        phoneticHint: {
          om: 'Ur-jiin ga-na-ma kaa-tee',
          am: 'Ur-ji te-wat te-nes-ta',
          en: 'Er-jee wohk up er-lee',
        },
      },
      {
        om: ['Leenci', 'xiqqaan', 'bishaan', 'qulqulluu', 'barbaada.'],
        am: ['ትንሹ', 'አንበሳ', 'ንጹህ', 'ውሃ', 'ይፈልጋል።'],
        en: ['The', 'little', 'lion', 'found', 'clean', 'water.'],
        phoneticHint: {
          om: 'Leen-ci xiq-qaan bi-shaan',
          am: 'Tin-shu an-be-sa',
          en: 'Thuh li-tul lai-un',
        },
      },
    ],
  },
];

export const BLOCK_CODING_STAGES: BlockCodingPayload[] = [
  {
    kind: 'BLOCK_CODING',
    stageNumber: 1,
    gridSize: 4,
    startPos: [0, 3],
    goalPos: [3, 3],
    rocks: [[1, 2]],
    availableBlocks: ['MOVE_FORWARD', 'REPEAT_3', 'TURN_RIGHT'],
    maxBlocks: 4,
  },
  {
    kind: 'BLOCK_CODING',
    stageNumber: 2,
    gridSize: 4,
    startPos: [0, 3],
    goalPos: [3, 1],
    rocks: [[1, 3]],
    availableBlocks: ['MOVE_FORWARD', 'IF_ROCK_JUMP', 'TURN_LEFT', 'REPEAT_2'],
    maxBlocks: 6,
  },
];

