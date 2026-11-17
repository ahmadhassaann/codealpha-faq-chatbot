import { faqs } from './faqs.mjs';

const segmenter = new Intl.Segmenter('en', { granularity: 'word' });
const stopWords = new Set('a an am are at be can could do does for from get how i in is it me my of on or should the there to was what when where which who will with would you your'.split(' '));
const equivalent = {
  assignments: 'assignment', homework: 'assignment', exercise: 'assignment', exercises: 'assignment',
  fees: 'cost', fee: 'cost', price: 'cost', pay: 'cost',
  enroll: 'enroll', enrollment: 'enroll', register: 'enroll', registration: 'enroll',
  installed: 'install', installation: 'install', installing: 'install',
  python3: 'python', weeks: 'week', hours: 'hour', classes: 'class',
  beginners: 'beginner', certificates: 'certificate', credentials: 'certificate',
  uploading: 'submit', upload: 'submit', submission: 'submit',
  capstone: 'project', projects: 'project', lessons: 'lesson', topics: 'topic',
};

function tokenize(text) {
  const normalized = text.normalize('NFKC').toLowerCase().replace(/sign[ -]+up/g, 'enroll');
  const words = [];
  for (const { segment, isWordLike } of segmenter.segment(normalized)) {
    if (isWordLike && !stopWords.has(segment)) words.push(Object.hasOwn(equivalent, segment) ? equivalent[segment] : segment);
  }
  return words;
}

const variants = faqs.flatMap((faq) => faq.questions.map((question) => ({ faq, words: tokenize(question) })));
const documents = new Map();
for (const { words } of variants) {
  for (const word of new Set(words)) documents.set(word, (documents.get(word) ?? 0) + 1);
}

function vectorize(words) {
  const counts = new Map();
  for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);
  const values = new Map([...counts].map(([word, count]) => [
    word, (1 + Math.log(count)) * (1 + Math.log((1 + variants.length) / (1 + (documents.get(word) ?? 0)))),
  ]));
  const norm = Math.hypot(...values.values());
  return new Map([...values].map(([word, weight]) => [word, weight / norm]));
}

const examples = variants.map(({ faq, words }) => ({ faq, vector: vectorize(words) }));

export function matchQuestion(question) {
  const query = vectorize(tokenize(question));
  const bestByTopic = new Map();
  for (const { faq, vector } of examples) {
    let score = 0;
    for (const [word, weight] of query) score += weight * (vector.get(word) ?? 0);
    bestByTopic.set(faq, Math.max(bestByTopic.get(faq) ?? 0, score));
  }

  const [[best, score], [, nextScore]] = [...bestByTopic].sort((a, b) => b[1] - a[1]);
  if (score < 0.3) return null;
  if (score - nextScore < 0.08) return null;
  return best;
}
