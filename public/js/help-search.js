// One vocabulary per article; terms can match different lines of the same answer.
/** @param {string} text */
export const fold = text => text.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '');
/** @param {string} text */
export const splitWords = text => text.split(/([\p{L}\p{N}][\p{L}\p{N}\p{M}]*)/gu);
/** @param {string} text */
const words = text => splitWords(text).filter((_, i) => i % 2).map(fold);

/** @param {{slug:string, category:string, question:string, lines:string[]}[]} articles */
export function indexHelp(articles) {
  return articles.map(article => {
    const vocab = new Map();
    for (const line of article.lines) for (const word of words(line)) vocab.set(word, 0);
    for (const word of words(article.lines[0])) vocab.set(word, 3);
    for (const word of words(article.question)) vocab.set(word, 8);
    return { ...article, vocab };
  });
}

// At most one insertion, deletion, substitution or adjacent swap. Don't correct
// short tokens or quantities: a wrong price or room capacity isn't a typo hint.
/** @param {string} a @param {string} b */
function near(a, b) {
  if (a.length < 4 || Math.abs(a.length - b.length) > 1 || /\p{N}/u.test(a + b)) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
  if (a.length > b.length) return a.slice(i + 1) === b.slice(i);
  return a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

/** @param {string} word @param {string} term */
function quality(word, term) {
  if (word === term) return 50;
  if (word.startsWith(term)) return 35;
  if (term.length >= 3 && word.includes(term)) return 25;
  return near(term, word) ? 10 : 0;
}

/** @param {string[]} lines @param {Set<string>} hits */
function excerpt(lines, hits) {
  for (const line of lines) {
    const parts = splitWords(line);
    const i = parts.findIndex((s, n) => n % 2 && hits.has(fold(s)));
    if (i < 0) continue;
    const start = Math.max(0, i - 12), end = Math.min(parts.length, i + 17);
    return (start ? '…' : '') + parts.slice(start, end).join('') + (end < parts.length ? '…' : '');
  }
  return '';
}

/** @param {ReturnType<typeof indexHelp>} index @param {string} raw @param {string} filter */
export function searchHelp(index, raw, filter = 'all') {
  // Match compact durations like “72h” to the article’s “72 hours”, without
  // changing the number or interpreting user input as a regular expression.
  const terms = [...new Set(words(raw.replace(/\b(\d+)h(?:rs?)?\b/gi, '$1 hours')))];
  const results = [];
  if (raw.trim() && !terms.length) return results;
  articles: for (const { slug, category, lines, vocab } of index) {
    if (filter !== 'all' && filter !== category) continue;
    const hits = new Set();
    let score = 0;
    for (const term of terms) {
      let best = 0, boost = 0;
      const candidates = [];
      for (const [word, weight] of vocab) {
        const q = quality(word, term);
        if (!q || q < best) continue;
        if (q > best) { best = q; boost = 0; candidates.length = 0; }
        candidates.push(word);
        boost = Math.max(boost, weight);
      }
      if (!best) continue articles;
      for (const word of candidates) hits.add(word);
      score += best + boost;
    }
    results.push({ slug, hits, score, preview: terms.length ? excerpt(lines, hits) : '' });
  }
  return results.sort((a, b) => b.score - a.score);
}
