import { describe, it, expect } from 'vitest';
import { knowledge, knowledgeSearch } from './knowledge';
import { studyRoute, studyProgress } from './study';
import { parseIndex } from './example-index';
import { content } from './localized-content';
import { sheetDocument } from './download-sheet';

describe.each(['zh', 'en'] as const)('study tools (%s)', (locale) => {
  const items = knowledge(locale);
  const pair = ['javascript', 'python'];
  const compiled = parseIndex(knowledgeSearch(locale));
  it('skips missing examples and canonicalizes the legacy closure', () => {
    const { route, position } = studyRoute(items, 'closure', pair);
    expect(route[position].id).toBe('feature:closures');
    expect(route.map((r) => r.id)).not.toContain(
      'feature:python-comprehensions'
    );
    expect(
      route.every((row) => pair.every((id) => row.languageIds.includes(id)))
    ).toBe(true);
    expect(studyRoute(items, route[0].id, pair).previous).toBeUndefined();
    expect(studyRoute(items, route.at(-1)!.id, pair).next).toBeUndefined();
    expect(studyRoute(items, 'array-filter', pair).previous?.id).toBe(
      'array-map'
    );
    const { done, next } = studyProgress(route, [
      'closure',
      'feature:closures',
      'invalid',
      route[0].id,
    ]);
    expect(done).toBe(2);
    expect(next).toBe(route[1]);
    expect(
      studyProgress(
        route,
        route.map((t) => t.id)
      ).next
    ).toBeUndefined();
  });
  it('provides every compact example in the same order as the catalog', () => {
    for (const item of items) {
      const entries = compiled.get(item.id)!.filter((e) => !e.supplement);
      expect(entries.map((e) => e.languageId)).toEqual(item.languageIds);
    }
    const ids = content(locale).languages.map((l) => l.id);
    for (const id of [
      'array-map',
      'array-filter',
      'error-handling',
      'feature:string-length',
    ]) {
      expect(compiled.get(id)!.map((e) => e.languageId)).toEqual(ids);
    }
    expect(compiled.get('async-await')!.map((e) => e.languageId)).toEqual([
      'javascript',
      'typescript',
      'python',
      'rust',
      'csharp',
      'swift',
      'kotlin',
    ]);
    for (const item of content(locale).idioms.filter(
      (i) => i.id === 'array-map' || i.id === 'array-filter'
    )) {
      for (const e of item.implementations) {
        expect(e.shortForm).toBeTruthy();
        expect(e.alternativeCode).toBeTruthy();
        expect(e.pitfall).toBeTruthy();
      }
    }
  });
  it('exports rendered code as text, removes links, and does not change the live sheet', () => {
    const sheet = document.createElement('div');
    sheet.innerHTML =
      '<h2>JS</h2><a href="/topic">Topic</a><details><summary>Expand</summary><code></code></details>';
    sheet.querySelector('code')!.textContent = '<script>alert(1)</script>&';
    const html = sheetDocument(sheet, locale);
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('href=');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('<details open');
    expect(sheet.querySelector('details')?.open).toBe(false);
  });
});
it('rejects a stale or malformed index so the catalog remains usable', () => {
  for (const bad of [
    null,
    [],
    [{ id: 'test', text: 'old' }],
    [{ id: 'a', examples: [null] }],
  ])
    expect(() => parseIndex(bad)).toThrow();
});
