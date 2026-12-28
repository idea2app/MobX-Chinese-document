import 'array-unique-proposal';

export interface PagefindResult {
  url: string;
  plain_excerpt?: string;
  content?: string;
  meta?: { title?: string };
}

export interface PagefindSearchIndex {
  search(query: string): Promise<{ results: { data(): Promise<PagefindResult> }[] }>;
}

export async function searchDocumentation(index: PagefindSearchIndex, question: string) {
  const search = async (query: string) => {
    const { results } = await index.search(query);
    return Promise.all(results.slice(0, 5).map(result => result.data()));
  };
  const exact = await search(question);
  if (exact.length) return exact;

  const technicalTerms = [...new Set(question.match(/[a-z][a-z0-9+.#_-]*/gi) || [])];
  if (technicalTerms.length > 1) {
    const technical = await search(technicalTerms.join(' '));
    if (technical.length) return technical;
  }
  const segmenter = new Intl.Segmenter('zh-CN', { granularity: 'word' });
  const terms = Array.from(segmenter.segment(question))
    .filter(({ isWordLike, segment }) => isWordLike && segment.length > 1)
    .map(({ segment }) => segment)
    .uniqueBy()
    .slice(0, 8);
  const batches = await Promise.all(terms.map(search));
  const ranked = new Map<string, { result: PagefindResult; matches: number; score: number }>();

  for (const batch of batches)
    for (const [position, result] of batch.entries()) {
      const current = ranked.get(result.url);
      if (current) {
        current.matches++;
        current.score += 1 / (position + 1);
      } else {
        ranked.set(result.url, { result, matches: 1, score: 1 / (position + 1) });
      }
    }
  return [...ranked.values()]
    .sort((a, b) => b.matches - a.matches || b.score - a.score)
    .slice(0, 5)
    .map(({ result }) => result);
}
