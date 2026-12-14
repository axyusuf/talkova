// Öğretmenler, senaryolar, hazır okuma metinleri ve seviye testi (hepsi özgün).
import type { Level } from './units';

export type Tutor = {
  id: string; name: string; accent: string; language: string; pitch: number; rate: number;
  style: string; skin: string; hair: string; shirt: string; about: string;
};

export const TUTORS: Tutor[] = [
  { id: 'maya', name: 'Maya', accent: 'Amerikan', language: 'en-US', pitch: 1.1, rate: 0.95, style: 'You are warm, encouraging and cheerful.', skin: '#E8B48C', hair: '#4A2A1E', shirt: '#EE6C4D', about: 'Neşeli ve sabırlı' },
  { id: 'oliver', name: 'Oliver', accent: 'İngiliz', language: 'en-GB', pitch: 0.9, rate: 0.9, style: 'You are calm, polite and precise, with a dry sense of humour.', skin: '#F0C7A6', hair: '#B07D3C', shirt: '#2F6F73', about: 'Sakin ve titiz' },
  { id: 'noor', name: 'Noor', accent: 'Avustralya', language: 'en-AU', pitch: 1, rate: 1, style: 'You are curious, energetic and like asking follow-up questions.', skin: '#B97A55', hair: '#1D1B22', shirt: '#6C5CE7', about: 'Meraklı ve enerjik' },
];

export const tutorById = (id: string) => TUTORS.find((t) => t.id === id) ?? TUTORS[0];

export type Scenario = { id: string; title: string; emoji: string; prompt: string; opener: string };

export const SCENARIOS: Scenario[] = [
  { id: 'free', title: 'Serbest sohbet', emoji: '💬', prompt: 'A relaxed free conversation about anything the learner likes.', opener: 'Hi! It is good to see you. What did you do today?' },
  { id: 'cafe', title: 'Kafede sipariş', emoji: '☕', prompt: 'You are a barista, the learner is a customer ordering at a café.', opener: 'Hello, welcome! What can I get for you?' },
  { id: 'interview', title: 'İş görüşmesi', emoji: '💼', prompt: 'You are a friendly interviewer, the learner applies for a job.', opener: 'Thanks for coming in. Could you tell me about yourself?' },
  { id: 'airport', title: 'Havalimanı', emoji: '✈️', prompt: 'You work at an airport check-in desk, the learner is a passenger.', opener: 'Good morning. May I see your passport, please?' },
  { id: 'hotel', title: 'Otel resepsiyonu', emoji: '🏨', prompt: 'You are a hotel receptionist, the learner is checking in.', opener: 'Good evening and welcome. Do you have a reservation?' },
  { id: 'doctor', title: 'Doktorda', emoji: '🩺', prompt: 'You are a doctor in a language practice role play, the learner describes a mild everyday complaint.', opener: 'Hello, please sit down. What seems to be the problem?' },
  { id: 'shop', title: 'Alışveriş', emoji: '🛍️', prompt: 'You are a shop assistant in a clothes store.', opener: 'Hi there! Are you looking for something special?' },
  { id: 'meet', title: 'Yeni biriyle tanışma', emoji: '🤝', prompt: 'You meet the learner at a social event and make small talk.', opener: 'Hi, I do not think we have met. How do you know the host?' },
];

export type Reading = {
  title: string; text: string;
  glossary: { en: string; tr: string }[];
  questions: { q: string; options: string[]; answer: number; why?: string }[];
};

export const READINGS: Record<Level, Reading> = {
  A1: { title: "Ali's morning", text: 'Ali is a baker. He wakes up at four every morning. He drinks a cup of tea and walks to his small shop. The shop is near the park. He makes fresh bread and cakes. At seven, people come to buy breakfast. Ali is tired in the afternoon, but he is happy.',
    glossary: [{ en: 'baker', tr: 'fırıncı' }, { en: 'near', tr: 'yakın' }, { en: 'fresh', tr: 'taze' }, { en: 'bread', tr: 'ekmek' }, { en: 'tired', tr: 'yorgun' }, { en: 'walks', tr: 'yürür' }],
    questions: [{ q: 'When does Ali wake up?', options: ['At four', 'At seven', 'At nine'], answer: 0, why: 'Metinde "He wakes up at four" diyor; yedide insanlar kahvaltılık almaya geliyor.' }, { q: 'Where is the shop?', options: ['Near a school', 'Near the park', 'In a mall'], answer: 1, why: 'Metinde "The shop is near the park" yazıyor.' }] },
  A2: { title: 'A rainy trip', text: 'Last month, Selin visited a small town by the sea. She wanted to swim, but it rained for three days. First she was sad. Then she found a tiny library next to her hotel. She read two books and talked with the old librarian, who told her stories about the town. Selin says it was her best holiday.',
    glossary: [{ en: 'town', tr: 'kasaba' }, { en: 'sea', tr: 'deniz' }, { en: 'rained', tr: 'yağmur yağdı' }, { en: 'tiny', tr: 'minik' }, { en: 'library', tr: 'kütüphane' }, { en: 'stories', tr: 'hikâyeler' }],
    questions: [{ q: 'Why was Selin sad?', options: ['The hotel was bad', 'It rained', 'She lost a book'], answer: 1, why: 'Üç gün yağmur yağdı ("it rained for three days"), bu yüzden üzüldü.' }, { q: 'Who told her stories?', options: ['The librarian', 'A fisherman', 'Her friend'], answer: 0, why: 'Metinde "the old librarian, who told her stories" geçiyor.' }] },
  B1: { title: 'The ten-minute habit', text: 'Many people give up learning a language because they try to study for hours at the weekend. Researchers suggest that short daily practice usually works better. Ten minutes of speaking every day gives your brain regular chances to remember words. It is also easier to build a habit when the task feels small. Missing one day is not a disaster, but try not to miss two.',
    glossary: [{ en: 'give up', tr: 'vazgeçmek' }, { en: 'suggest', tr: 'öne sürmek' }, { en: 'daily', tr: 'günlük' }, { en: 'remember', tr: 'hatırlamak' }, { en: 'habit', tr: 'alışkanlık' }, { en: 'disaster', tr: 'felaket' }],
    questions: [{ q: 'What works better?', options: ['Long weekend study', 'Short daily practice', 'Only reading'], answer: 1, why: '"short daily practice usually works better" cümlesi bunu söylüyor.' }, { q: 'The advice about missed days is:', options: ['Never miss any', 'Try not to miss two', 'Stop after one'], answer: 1, why: '"Missing one day is not a disaster, but try not to miss two."' }] },
  B2: { title: 'Quiet cities', text: 'Several cities have begun measuring noise as carefully as they measure air quality. Sensors placed on street lamps reveal that traffic is not the only culprit: delivery vehicles, building work and even badly designed squares can trap sound. Planners argue that quieter streets improve sleep and concentration, although some shop owners worry that restrictions on deliveries will raise their costs.',
    glossary: [{ en: 'measuring', tr: 'ölçmek' }, { en: 'reveal', tr: 'ortaya çıkarmak' }, { en: 'culprit', tr: 'suçlu, sebep' }, { en: 'trap', tr: 'hapsetmek' }, { en: 'argue', tr: 'savunmak' }, { en: 'restrictions', tr: 'kısıtlamalar' }],
    questions: [{ q: 'Where are the sensors?', options: ['In shops', 'On street lamps', 'In cars'], answer: 1, why: '"Sensors placed on street lamps": sensörler sokak lambalarında.' }, { q: 'Why are some shop owners worried?', options: ['Higher costs', 'More traffic', 'Poor sleep'], answer: 0, why: 'Teslimat kısıtlamaları maliyetlerini artıracak diye endişeliler ("raise their costs").' }] },
  C1: { title: 'The cost of convenience', text: 'Convenience is rarely free; it is merely priced somewhere we are not looking. An application that remembers our preferences spares us a few seconds, yet it also narrows the range of things we are likely to stumble upon. The trade-off is not necessarily a bad one. What matters is whether we made it deliberately, or simply drifted into it because the default was too comfortable to question.',
    glossary: [{ en: 'merely', tr: 'yalnızca' }, { en: 'spares', tr: 'kurtarır' }, { en: 'stumble upon', tr: 'tesadüfen bulmak' }, { en: 'trade-off', tr: 'ödünleşim' }, { en: 'deliberately', tr: 'bilinçli olarak' }, { en: 'drifted', tr: 'sürüklendi' }],
    questions: [{ q: 'The writer thinks the trade-off is:', options: ['Always harmful', 'Fine if chosen consciously', 'Impossible to notice'], answer: 1, why: '"What matters is whether we made it deliberately": önemli olan bilinçli seçmek.' }, { q: 'What does convenience narrow?', options: ['What we discover', 'Our income', 'Our memory'], answer: 0, why: '"narrows the range of things we are likely to stumble upon": keşfedeceklerimizi daraltır.' }] },
  C2: { title: 'The quiet tyranny of the average', text: 'Recommendation systems rarely compel us to do anything; they merely arrange the options so that one path feels effortless and every other, faintly perverse. Over time, taste ceases to be something we discover and becomes something we are served. The danger is not that the suggestions are poor, but that they are tolerable: nothing jars, nothing provokes, and the occasional, unaccountable delight that once arose from a wrong turn is quietly engineered out of existence.',
    glossary: [{ en: 'compel', tr: 'zorlamak' }, { en: 'perverse', tr: 'ters, aksi' }, { en: 'jars', tr: 'rahatsız eder, uyumsuz düşer' }, { en: 'provokes', tr: 'kışkırtır, düşündürür' }, { en: 'unaccountable', tr: 'açıklanamayan' }, { en: 'engineered out', tr: 'tasarımla ortadan kaldırılmış' }],
    questions: [{ q: 'According to the writer, the real danger of recommendations is that they are:', options: ['Inaccurate', 'Merely tolerable', 'Expensive'], answer: 1, why: '"The danger is not that the suggestions are poor, but that they are tolerable": tehlike, önerilerin kötü değil, sadece idare eder olması.' }, { q: 'What is being lost?', options: ['Unexpected pleasure from wrong turns', 'Our free time', 'Access to options'], answer: 0, why: '"the occasional, unaccountable delight that once arose from a wrong turn": yanlış dönüşlerden doğan beklenmedik keyif.' }] },
};

export const READING_TOPICS = ['technology', 'travel', 'food', 'sport', 'science', 'daily life', 'nature'];
