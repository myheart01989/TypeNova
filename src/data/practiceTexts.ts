import type { TestMode } from '../types';

export const COMMON_100_WORDS = [
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'it',
  'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this',
  'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or',
  'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so',
  'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when',
  'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know', 'take', 'people',
  'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other', 'than',
  'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also', 'back',
  'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even',
  'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us', 'hand',
];

export const COMMON_EXTENDED_WORDS = [
  ...COMMON_100_WORDS,
  'right', 'still', 'should', 'world', 'school', 'family', 'student', 'group', 'country', 'problem',
  'place', 'small', 'large', 'early', 'young', 'important', 'public', 'able', 'change', 'house',
  'point', 'power', 'story', 'learn', 'plant', 'light', 'sound', 'house', 'river', 'mountain',
  'forest', 'morning', 'evening', 'summer', 'winter', 'spring', 'autumn', 'window', 'garden', 'bridge',
  'friend', 'leader', 'writer', 'reader', 'player', 'worker', 'teacher', 'helper', 'travel', 'simple',
  'strong', 'gentle', 'bright', 'quiet', 'clear', 'steady', 'smooth', 'honest', 'clever', 'kind',
  'create', 'build', 'design', 'explore', 'follow', 'listen', 'notice', 'practice', 'focus', 'finish',
  'better', 'faster', 'higher', 'deeper', 'closer', 'longer', 'faster', 'always', 'never', 'often',
  'around', 'before', 'behind', 'between', 'during', 'inside', 'outside', 'through', 'toward', 'within',
  'answer', 'energy', 'future', 'growth', 'health', 'idea', 'lesson', 'market', 'memory', 'method',
  'minute', 'moment', 'motion', 'nature', 'number', 'office', 'option', 'parent', 'period', 'person',
  'reason', 'record', 'result', 'return', 'review', 'rhythm', 'safety', 'sample', 'screen', 'season',
  'second', 'secret', 'shadow', 'signal', 'silver', 'single', 'source', 'speech', 'spirit', 'square',
  'street', 'string', 'studio', 'supply', 'switch', 'symbol', 'system', 'talent', 'target', 'temple',
  'theory', 'thread', 'ticket', 'timing', 'toward', 'travel', 'tunnel', 'update', 'valley', 'volume',
  'wonder', 'yellow', 'growth', 'effort', 'habits', 'skills', 'master', 'modern', 'pencil', 'planet',
  'pocket', 'polish', 'portal', 'puzzle', 'quartz', 'radius', 'recipe', 'relief', 'remote', 'repair',
  'rescue', 'ribbon', 'rocket', 'saddle', 'salmon', 'saturn', 'scroll', 'search', 'sector', 'sensor',
  'series', 'shield', 'shovel', 'sketch', 'sleeve', 'socket', 'spruce', 'stable', 'status', 'stream',
];

export const DIFFICULT_WORDS = [
  'rhythm', 'accommodate', 'bureaucracy', 'conscientious', 'discipline', 'entrepreneur',
  'exaggerate', 'fahrenheit', 'guarantee', 'hierarchy', 'idiosyncrasy', 'juxtaposition',
  'knowledgeable', 'liaison', 'maintenance', 'necessary', 'occurrence', 'parallel',
  'questionnaire', 'resilience', 'synchronization', 'temperature', 'unbelievable', 'vacuum',
  'xylophone', 'yacht', 'zealous', 'architecture', 'benevolent', 'chronological',
  'deliberate', 'equilibrium', 'fluctuation', 'gratitude', 'hypothesis', 'illuminate',
  'jurisdiction', 'kaleidoscope', 'labyrinth', 'magnificent', 'navigation', 'observation',
  'perseverance', 'qualification', 'recognition', 'sophisticated', 'transformation', 'unanimous',
  'vulnerability', 'wavelength', 'extraordinary', 'circumstance', 'collaboration', 'efficiency',
];

export const SHORT_SENTENCES = [
  'Good posture helps you type with comfort and steady speed.',
  'Keep your fingers resting gently on the home row keys.',
  'Small daily practice builds strong and lasting typing habits.',
  'Look at the screen instead of down at your keyboard.',
  'Accuracy always comes before raw typing speed.',
  'Feel the small bumps on F and J with your index fingers.',
  'Take a calm breath and move smoothly between each letter.',
  'Consistent effort turns hard skills into easy routines.',
  'Clear focus makes every single keystroke feel effortless.',
  'Celebrate progress every time you beat your personal best.',
  'A quiet mind helps your hands find the right rhythm.',
  'Use the spacebar lightly with whichever thumb feels natural.',
  'Slow practice teaches your brain the exact path to each key.',
  'Mistakes are useful clues that show which keys need more care.',
];

export const LONG_SENTENCES = [
  'When you place your fingers lightly on the home row keys and maintain relaxed shoulders, your typing stamina improves noticeably over longer sessions.',
  'Learning to touch type is similar to playing a musical instrument because steady rhythm and clean accuracy eventually unlock remarkable speed.',
  'Experienced writers and programmers rely on automatic muscle memory so their thoughts can flow directly onto the screen without interruption.',
  'Even ten to fifteen minutes of deliberate daily practice can transform hesitant typing into a smooth, confident, and reliable lifelong skill.',
  'By paying close attention to the specific keys that cause repeated errors, you can turn your weakest spots into your strongest foundations.',
  'Before trying to break a speed record, aim for ninety-six percent accuracy across several full paragraphs with steady and relaxed breathing.',
];

export const CONVERSATION_TEXTS = [
  'Good morning! Are you ready for the team meeting at ten? Yes, I just finished reviewing the notes and I am ready to share our updates.',
  'Thanks for sending over the draft so quickly. Could we adjust the headline on page two before we publish? Sure thing, I will update it right now.',
  'Did you get a chance to try the new coffee shop near the library? Yes, it is super cozy and quiet enough to get a lot of reading done.',
  'Let me know when you arrive at the station so I can meet you outside the main entrance. I am five minutes away and the train is right on time.',
  'How has your typing practice been going this week? Much better! I finally stopped looking down at my hands and my accuracy jumped up.',
];

export const PARAGRAPH_TEXTS = [
  'The secret to becoming a fast typist is rarely about forcing your fingers to move in a frantic rush. Instead, it comes from smooth coordination, calm breathing, and trusting where each key sits beneath your fingertips. When your hands stay centered on the home row and return after every reach, you eliminate wasted motion and reduce fatigue during long work sessions.',
  'Modern work and study depend heavily on clear written communication. Whether you are composing an important email, writing class notes, preparing a business report, or building software, typing without hesitation lets you concentrate completely on your ideas. A few weeks of patient daily practice pays dividends every single day for the rest of your life.',
  'Libraries have always served as quiet anchors for curious minds. Beyond shelves of printed books, they offer warm light, shared tables, and the calm hum of people learning new things side by side. Stepping into a focused space, even for half an hour, helps the brain shift away from distraction and absorb complex information more deeply.',
  'Every river begins as a small collection of raindrops choosing the easiest path downhill. Over time, steady motion carves valleys, feeds forests, and connects distant cities to the sea. Skill building follows the exact same pattern: gentle daily repetition creates remarkable results when you keep showing up week after week.',
];

export const NUMBER_TEXTS = [
  '1984 2026 405 718 930 12 45 67 89 100 250 375 500 625 840 999',
  'Order 4829 shipped on 10/24/2026 with tracking 739104. Total due: $149.95.',
  'Flight 208 departs Gate 14 at 08:45 and arrives at 11:30. Seat 17A confirmed.',
  'Room 304 holds 24 desks, 18 monitors, 12 lamps, and 6 whiteboards for 2027.',
  'Score breakdown: 96.5% accuracy, 58.2 WPM, 1420 points, 0 missed prompts.',
];

export const SYMBOL_PUNCTUATION_TEXTS = [
  'Hello! Wait—did you check the email address (alex.chen@example.com) and update the file?',
  'Items needed: "notebook," [blue pen], {sticky notes}, 25% discount, & #48 receipt!',
  'Wait: 10 + 15 = 25; 100 - 37 = 63; 8 * 9 = 72; 90 / 6 = 15 (check again!).',
  'She smiled and asked, "Are we really ready?" He replied, "Yes—let\'s begin right now!"',
  'Use dashes—like this—sparingly; semicolons connect closely related ideas neatly.',
];

export const BUSINESS_TEXTS = [
  'Dear Team, Thank you for your thorough review of the quarterly roadmap. Attached is the updated schedule reflecting our key milestones for the upcoming release. Please share any final feedback by Thursday at 3:00 PM so we can finalize the agenda before Friday\'s kickoff meeting. Best regards, Maya Patel',
  'Executive Summary: Customer onboarding completion improved by 18% this quarter after simplifying the first-week setup checklist. Support ticket volume remained steady despite a 24% increase in active accounts, demonstrating strong self-service adoption across both desktop and mobile users.',
  'Meeting Recap: We agreed to prioritize reliability improvements during the next two sprints, run usability sessions with five first-time learners, and publish an accessible quick-start guide. Action owners will update the shared tracker before Wednesday morning.',
];

export const PROGRAMMING_TEXTS = [
  'function calculateWpm(chars: number, seconds: number): number { if (seconds <= 0) return 0; return Math.round((chars / 5) / (seconds / 60)); }',
  'const users = records.filter((item) => item.active && item.score >= 90).map((item) => item.name.trim());',
  'export async function fetchProfile(id: string) { const res = await fetch(`/api/users/${id}`); if (!res.ok) throw new Error("Not found"); return res.json(); }',
  'interface Metrics { grossWpm: number; netWpm: number; accuracy: number; mistakes: string[]; } const empty: Metrics = { grossWpm: 0, netWpm: 0, accuracy: 100, mistakes: [] };',
  'for (let i = 0; i < words.length; i++) { const key = words[i].toLowerCase(); counts[key] = (counts[key] ?? 0) + 1; }',
];

export interface PracticeCategory {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  recommendedMinutes: number;
  kind: 'words' | 'sentences' | 'paragraphs' | 'code' | 'custom';
}

export const PRACTICE_CATEGORIES: PracticeCategory[] = [
  { id: 'common-100', title: 'Top 100 English Words', description: 'Build automatic muscle memory for the words you type every single minute.', difficulty: 'easy', recommendedMinutes: 2, kind: 'words' },
  { id: 'common-500', title: 'Top 500 English Words', description: 'Expand your everyday vocabulary with balanced common words.', difficulty: 'easy', recommendedMinutes: 3, kind: 'words' },
  { id: 'common-1000', title: 'Top 1000 Word Mix', description: 'Varied high-frequency English drills combining short and medium words.', difficulty: 'medium', recommendedMinutes: 5, kind: 'words' },
  { id: 'difficult-words', title: 'Difficult Vocabulary', description: 'Challenge finger coordination with tricky spellings and unusual letter pairs.', difficulty: 'hard', recommendedMinutes: 3, kind: 'words' },
  { id: 'conversations', title: 'Everyday Conversations', description: 'Natural dialogue filled with questions, replies, and smooth punctuation.', difficulty: 'easy', recommendedMinutes: 2, kind: 'sentences' },
  { id: 'short-sentences', title: 'Short Sentences', description: 'Clean single-sentence drills perfect for beginners building rhythm.', difficulty: 'easy', recommendedMinutes: 2, kind: 'sentences' },
  { id: 'long-sentences', title: 'Long Sentences', description: 'Practice maintaining steady breath and pace across longer clauses.', difficulty: 'medium', recommendedMinutes: 3, kind: 'sentences' },
  { id: 'paragraphs', title: 'Full Paragraphs', description: 'Build endurance and focus with rich multi-sentence reading passages.', difficulty: 'medium', recommendedMinutes: 5, kind: 'paragraphs' },
  { id: 'numbers', title: 'Numbers & Dates', description: 'Master top-row number reaches, times, totals, and dates.', difficulty: 'medium', recommendedMinutes: 2, kind: 'sentences' },
  { id: 'special-chars', title: 'Special Characters', description: 'Practice brackets, symbols, math operators, and email formats.', difficulty: 'hard', recommendedMinutes: 2, kind: 'sentences' },
  { id: 'punctuation', title: 'Punctuation Mastery', description: 'Type commas, quotes, dashes, colons, and semicolons cleanly.', difficulty: 'medium', recommendedMinutes: 3, kind: 'sentences' },
  { id: 'business', title: 'Business Writing', description: 'Real-world emails, meeting recaps, and executive summaries.', difficulty: 'hard', recommendedMinutes: 5, kind: 'paragraphs' },
  { id: 'programming', title: 'Programming & Code', description: 'TypeScript snippets, braces, arrows, and camelCase identifiers.', difficulty: 'expert', recommendedMinutes: 3, kind: 'code' },
  { id: 'custom', title: 'Custom Text', description: 'Paste your own article, notes, essay, or speech to practice.', difficulty: 'medium', recommendedMinutes: 2, kind: 'custom' },
];

function shufflePick(pool: string[], count: number, seed?: number): string[] {
  const result: string[] = [];
  let s = seed ?? Math.floor(Math.random() * 100000);
  const nextRand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(nextRand() * pool.length);
    result.push(pool[idx]);
  }
  return result;
}

export function generatePracticeText(categoryId: string, wordCount = 40, customText = ''): string {
  if (categoryId === 'custom') {
    const trimmed = customText.trim().replace(/\s+/g, ' ');
    return trimmed || SHORT_SENTENCES[0];
  }
  switch (categoryId) {
    case 'common-100':
      return shufflePick(COMMON_100_WORDS, wordCount).join(' ');
    case 'common-500':
      return shufflePick(COMMON_EXTENDED_WORDS, wordCount).join(' ');
    case 'common-1000':
      return shufflePick([...COMMON_EXTENDED_WORDS, ...DIFFICULT_WORDS.slice(0, 20)], wordCount).join(' ');
    case 'difficult-words':
      return shufflePick(DIFFICULT_WORDS, Math.min(wordCount, 45)).join(' ');
    case 'conversations':
      return shufflePick(CONVERSATION_TEXTS, Math.max(1, Math.round(wordCount / 22))).join(' ');
    case 'short-sentences':
      return shufflePick(SHORT_SENTENCES, Math.max(2, Math.round(wordCount / 11))).join(' ');
    case 'long-sentences':
      return shufflePick(LONG_SENTENCES, Math.max(2, Math.round(wordCount / 22))).join(' ');
    case 'paragraphs':
      return shufflePick(PARAGRAPH_TEXTS, Math.max(1, Math.round(wordCount / 55))).join(' ');
    case 'numbers':
      return shufflePick(NUMBER_TEXTS, Math.max(2, Math.round(wordCount / 16))).join(' ');
    case 'special-chars':
    case 'punctuation':
      return shufflePick(SYMBOL_PUNCTUATION_TEXTS, Math.max(2, Math.round(wordCount / 14))).join(' ');
    case 'business':
      return shufflePick(BUSINESS_TEXTS, Math.max(1, Math.round(wordCount / 45))).join(' ');
    case 'programming':
      return shufflePick(PROGRAMMING_TEXTS, Math.max(2, Math.round(wordCount / 18))).join(' ');
    default:
      return shufflePick(COMMON_100_WORDS, wordCount).join(' ');
  }
}

export function generateTestText(mode: TestMode, durationSeconds: number, customText = ''): string {
  const approxWords = Math.max(40, Math.min(260, Math.ceil((durationSeconds / 60) * 95) + 25));
  if (mode === 'custom') {
    const cleaned = customText.trim().replace(/\s+/g, ' ');
    return cleaned || PARAGRAPH_TEXTS[0];
  }
  switch (mode) {
    case 'easy':
      return shufflePick(COMMON_100_WORDS, approxWords).join(' ');
    case 'medium':
      return shufflePick(COMMON_EXTENDED_WORDS, approxWords).join(' ');
    case 'hard':
      return shufflePick([...LONG_SENTENCES, ...PARAGRAPH_TEXTS], Math.max(3, Math.ceil(approxWords / 28))).join(' ');
    case 'expert':
      return shufflePick([...DIFFICULT_WORDS, ...SYMBOL_PUNCTUATION_TEXTS, ...PROGRAMMING_TEXTS], Math.max(3, Math.ceil(approxWords / 22))).join(' ');
    case 'random-words':
      return shufflePick(COMMON_EXTENDED_WORDS, approxWords).join(' ');
    case 'sentences':
      return shufflePick([...SHORT_SENTENCES, ...LONG_SENTENCES], Math.max(4, Math.ceil(approxWords / 15))).join(' ');
    case 'paragraphs':
      return shufflePick(PARAGRAPH_TEXTS, Math.max(2, Math.ceil(approxWords / 55))).join(' ');
    case 'numbers':
      return shufflePick(NUMBER_TEXTS, Math.max(4, Math.ceil(approxWords / 14))).join(' ');
    case 'punctuation':
      return shufflePick([...SYMBOL_PUNCTUATION_TEXTS, ...CONVERSATION_TEXTS], Math.max(4, Math.ceil(approxWords / 18))).join(' ');
    default:
      return shufflePick(COMMON_EXTENDED_WORDS, approxWords).join(' ');
  }
}

export function getDailyChallengePassage(dateKey: string): { title: string; text: string; theme: string } {
  const seed = dateKey.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
  const themes = ['Morning Focus', 'Steady Rhythm', 'Clear Writing', 'Precision Sprint', 'Calm Speed'];
  const pool = [...PARAGRAPH_TEXTS, ...BUSINESS_TEXTS, ...LONG_SENTENCES.slice(0, 4)];
  const primary = pool[Math.abs(seed) % pool.length];
  const secondary = SHORT_SENTENCES[Math.abs(seed + 3) % SHORT_SENTENCES.length];
  return {
    title: `Daily Challenge · ${themes[Math.abs(seed) % themes.length]}`,
    theme: themes[Math.abs(seed) % themes.length],
    text: `${primary} ${secondary}`,
  };
}
