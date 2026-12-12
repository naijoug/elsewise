import { describe, expect, it } from 'vitest';
import {
  comparisonHref,
  comparisonIds,
  readCatalogLanguages,
} from './comparison';

const languages = [{ id: 'javascript' }, { id: 'python' }, { id: 'go' }];

describe('catalog language selection', () => {
  it.each([
    ['language=python&with=javascript', '', 'python', 'javascript'],
    ['language=go&with=go', '', 'go', ''],
    ['language=go&with=python', 'javascript', 'go', ''],
    ['language=python&with=unknown', '', 'python', ''],
    ['language=python', 'python', '', ''],
    ['language=unknown&with=python', '', '', ''],
    ['with=go', '', '', ''],
  ])('normalizes %s on a %s page', (query, fixed, language, against) => {
    expect(
      readCatalogLanguages(new URLSearchParams(query), languages, fixed)
    ).toEqual({
      language,
      against,
    });
  });
});

describe('shared comparisons', () => {
  it('keeps ordered registered IDs even when a topic has no matching code', () => {
    expect(
      comparisonIds('python,go,,,python,missing,javascript', languages)
    ).toEqual(['python', 'go', 'javascript']);
    expect(comparisonIds(null, languages)).toEqual([]);
    expect(comparisonIds('unknown', languages)).toEqual([]);
  });
  it('never rewrites external references or sends them the comparison', () => {
    const source = 'https://example.org/reference?view=all#length';
    expect(comparisonHref(source, ['go', 'python'])).toBe(source);
    expect(comparisonHref(source, [])).toBe(source);
  });
  it('preserves the hosting prefix, locale, other queries and fragment on reset', () => {
    const path = '/elsewise/en/feature/functions/?mode=full#code';
    const url = comparisonHref(path, ['go', 'python']);
    expect(new URL(url, location.href).searchParams.get('compare')).toBe(
      'go,python'
    );
    expect(comparisonHref(url, [])).toBe(path);
  });
});
