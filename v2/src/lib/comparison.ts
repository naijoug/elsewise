type Language = { id: string };

export function readCatalogLanguages(
  params: URLSearchParams,
  languages: Language[],
  fixedLanguage = ''
) {
  const valid = (key: string) =>
    languages.find(({ id }) => id === params.get(key))?.id || '';
  const language = valid('language');
  const other = valid('with');
  return {
    language: language === fixedLanguage ? '' : language,
    against: !fixedLanguage && language && language !== other ? other : '',
  };
}

export function comparisonIds(value: string | null, languages: Language[]) {
  const known = new Set(languages.map(({ id }) => id));
  return [...new Set(value?.split(','))].filter((id) => known.has(id));
}

export function comparisonHref(href: string, ids: string[]) {
  const url = new URL(href, location.href);
  if (url.origin !== location.origin) return href;
  if (ids.length) url.searchParams.set('compare', ids.join(','));
  else url.searchParams.delete('compare');
  return url.pathname + url.search + url.hash;
}
