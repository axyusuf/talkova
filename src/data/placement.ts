// Seviye tespit testi soru bankası (özgün). mc: ilk seçenek doğru, çalışma anında karılır.
import type { Level } from '@/lib/cefr';

export type McItem = { id: string; kind: 'mc'; level: Level; topic: 'Gramer' | 'Kelime'; q: string; options: [string, string, string, string] };
export type DictationItem = { id: string; kind: 'dictation'; level: Level; say: string };
export type CompleteItem = { id: string; kind: 'complete'; level: Level; q: string; hint: string; answers: string[] };
export type Item = McItem | DictationItem | CompleteItem;

const mc = (level: Level, topic: McItem['topic'], q: string, ...options: [string, string, string, string]): McItem => ({ id: `mc-${level}-${q.slice(0, 12)}`, kind: 'mc', level, topic, q, options });
const dict = (level: Level, say: string): DictationItem => ({ id: `d-${level}-${say.slice(0, 10)}`, kind: 'dictation', level, say });
const fill = (level: Level, q: string, hint: string, ...answers: string[]): CompleteItem => ({ id: `c-${level}-${q.slice(0, 10)}`, kind: 'complete', level, q, hint, answers });

export const MC_BANK: McItem[] = [
  mc('A1', 'Gramer', 'She ___ a teacher.', 'is', 'are', 'am', 'be'),
  mc('A1', 'Kelime', 'Which word is a fruit?', 'apple', 'chair', 'window', 'road'),
  mc('A1', 'Gramer', 'I ___ coffee every day.', 'drink', 'drinks', 'drinking', 'drunk'),
  mc('A2', 'Gramer', 'Yesterday we ___ to the cinema.', 'went', 'go', 'goed', 'gone'),
  mc('A2', 'Gramer', 'This bag is ___ than that one.', 'cheaper', 'more cheap', 'cheapest', 'cheap'),
  mc('A2', 'Kelime', 'You need a ___ to enter another country.', 'passport', 'receipt', 'ceiling', 'blanket'),
  mc('B1', 'Gramer', 'I have lived here ___ 2019.', 'since', 'for', 'from', 'during'),
  mc('B1', 'Gramer', 'If it rains tomorrow, we ___ at home.', 'will stay', 'stay', 'would stay', 'stayed'),
  mc('B1', 'Kelime', 'She tried to ___ me to join the team.', 'persuade', 'pretend', 'persist', 'permit'),
  mc('B2', 'Gramer', 'If I ___ more time, I would learn Japanese.', 'had', 'have', 'would have', 'has had'),
  mc('B2', 'Gramer', 'The new policy ___ next week.', 'will be announced', 'will announce', 'is announce', 'would announce'),
  mc('B2', 'Kelime', 'The company faces a ___ shortage of skilled workers.', 'severe', 'strong', 'heavy', 'deep'),
  mc('C1', 'Gramer', 'Hardly ___ the office when the phone rang.', 'had she left', 'she had left', 'she left', 'did she leave'),
  mc('C1', 'Kelime', 'The findings are ___ with earlier research.', 'consistent', 'insistent', 'resistant', 'assistant'),
  mc('C1', 'Kelime', 'She was reluctant to ___ her opinion in front of the board.', 'voice', 'vote', 'vow', 'veil'),
  mc('C2', 'Gramer', 'Had it not been for his help, the deal ___ collapsed.', 'would have', 'will have', 'would', 'had'),
  mc('C2', 'Kelime', 'His statement was deliberately ___, leaving room for several interpretations.', 'equivocal', 'equitable', 'equable', 'equivalent'),
  mc('C2', 'Gramer', 'Not only ___ the deadline, but he also exceeded the budget.', 'did he miss', 'he missed', 'he did miss', 'missed he'),
];

export const DICTATION_BANK: DictationItem[] = [
  dict('A1', 'I like my red bag.'), dict('A1', 'The cat is on the table.'),
  dict('A2', 'We are going to visit my aunt tomorrow.'), dict('A2', 'Can you tell me the way to the station?'),
  dict('B1', 'I have been working here for three years.'), dict('B1', 'She said she would call me later.'),
  dict('B2', 'Despite the heavy rain, the match was not cancelled.'), dict('B2', 'He suggested postponing the meeting until next week.'),
  dict('C1', 'The committee has yet to reach a consensus on the proposal.'), dict('C1', 'Having considered all the options, they chose to proceed cautiously.'),
  dict('C2', 'Notwithstanding the setbacks, the initiative gradually gained momentum.'), dict('C2', 'Scarcely had the speaker finished when the audience erupted.'),
];

export const COMPLETE_BANK: CompleteItem[] = [
  fill('A1', 'My name ___ Ali.', 'is', 'is'), fill('A1', 'There ___ a book on the desk.', 'is / are', 'is'),
  fill('A2', 'I ___ to school yesterday.', 'go fiilinin geçmişi', 'went'), fill('A2', 'She is ___ than her sister.', 'tall', 'taller'),
  fill('B1', 'I have never ___ such a big house.', 'see fiilinin 3. hali', 'seen'), fill('B1', 'If I ___ you, I would call him.', 'be', 'were'),
  fill('B2', 'He asked me where I ___.', 'live (dolaylı anlatım)', 'lived'), fill('B2', 'The bridge ___ in 1990.', 'build, edilgen', 'was built'),
  fill('C1', 'I wish I ___ the answer yesterday.', 'know', 'had known'), fill('C1', 'It is high time we ___.', 'leave', 'left'),
  fill('C2', 'Were it not ___ the delay, we would have arrived on time.', 'edat', 'for'), fill('C2', 'Not until he left ___ she realise the truth.', 'yardımcı fiil', 'did'),
];

export const WRITING_PROMPTS = [
  'Tell me about your last holiday or a place you would like to visit.',
  'Describe your daily routine or what you did yesterday.',
  'What do you like to do in your free time, and why?',
];
