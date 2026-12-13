import { describe, expect, it } from 'vitest';
import { knowledge, knowledgeSearch } from './knowledge';
import { searchTopics, topicAliases } from './topic-search';

describe.each(['zh', 'en'] as const)('topic search (%s)', (locale) => {
  const items = knowledge(locale);
  const index = new Map(
    knowledgeSearch(locale).map(({ id, examples }) => [id, examples])
  );

  it('resolves every alias before the full index arrives and keeps it first afterwards', () => {
    for (const [id, aliases] of Object.entries(topicAliases)) {
      for (const alias of aliases) {
        for (const source of [null, index]) {
          const { results } = searchTopics(
            items,
            ' ' + alias.toUpperCase() + ' ',
            source
          );
          expect(results[0]?.id, alias).toBe(id);
          expect(results.filter((item) => item.id === id)).toHaveLength(1);
        }
      }
    }
  });

  it('retains curriculum order without a query and does not mutate the catalog', () => {
    const before = items.map(({ id }) => id);
    const { results } = searchTopics(items, 'map', index);
    expect(results[0].id).toBe('array-map');
    expect(results.some((item) => item.id === 'feature:key-value-maps')).toBe(
      true
    );
    expect(
      searchTopics(items, '  ', index).results.map(({ id }) => id)
    ).toEqual(before);
  });

  it('keeps the search inside the filtered list, including after loading the index', () => {
    const go = items.filter((item) => item.languageIds.includes('go'));
    expect(
      searchTopics(go, '数组筛选', index).results.map((i) => i.id)
    ).toContain('array-filter');
    const query = 'numbers.map(n => n * 2)';
    expect(searchTopics(items, query, null).results).toHaveLength(0);
    expect(searchTopics(items, query, index).matches.get('array-map')).toBe(
      'example'
    );
  });

  it.each([
    ['RuneCountInString', 'go'],
    ['array_values', 'php'],
    ['read_to_string', 'rust'],
  ])('scopes %s to %s', (term, id) => {
    expect(
      searchTopics(items, term, index, ['javascript', 'python']).results
    ).toHaveLength(0);
    const { hits } = searchTopics(items, term, index, [id]);
    expect([...hits.values()][0]).toMatchObject({
      languageId: id,
      line: expect.stringContaining(term),
    });
  });
  it('keeps language-specific aliases out of unrelated comparisons', () => {
    const pair = ['python', 'rust'];
    const scope = items.filter((i) =>
      pair.every((id) => i.languageIds.includes(id))
    );
    expect(searchTopics(scope, 'JSON.parse', index, pair).results).toHaveLength(
      0
    );
    expect(
      searchTopics(scope, 'array.filter', index, pair).results
    ).toHaveLength(0);
    expect(searchTopics(scope, '数组筛选', index, pair).results[0].id).toBe(
      'array-filter'
    );
  });

  it('ranks exact title, alias, partial title, description, metadata and code in order', () => {
    const topic = { ...items[0], title: 'other', description: '', search: '' };
    const fixture = [
      { ...topic, id: 'code' },
      { ...topic, id: 'tag', search: 'map' },
      { ...topic, id: 'summary', description: 'Map values' },
      { ...topic, id: 'partial', title: 'Mapping' },
      { ...topic, id: 'array-map' },
      { ...topic, id: 'exact', title: 'Map' },
    ];
    const { results } = searchTopics(
      fixture,
      'map',
      new Map([
        [
          'code',
          [{ languageId: 'javascript', code: 'array.map(x)', notes: '' }],
        ],
      ])
    );
    expect(results.map(({ id }) => id)).toEqual([
      'exact',
      'array-map',
      'partial',
      'summary',
      'tag',
      'code',
    ]);
  });
});
