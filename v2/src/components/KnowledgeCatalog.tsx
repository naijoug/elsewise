import ActionIcon from './ActionIcon';
import { useEffect, useRef, useState } from 'react';
import type { KnowledgeItem } from '../lib/knowledge';
import type { Locale } from '../lib/ui-i18n';
import { hasTopic } from '../lib/knowledge-identity';
import { usePreferences } from '../lib/preferences';
import { comparisonHref, readCatalogLanguages } from '../lib/comparison';
import { searchTopics, type Match } from '../lib/topic-search';
import { parseIndex, type ExampleIndex } from '../lib/example-index';
import { StudyTools, StudyView, type StudyMode } from './StudyTools';
import FavoriteButton from './FavoriteButton';
type Chapter = { id: string; title: string };
export default function KnowledgeCatalog({
  items,
  chapters,
  languages,
  base,
  locale = 'zh',
  savedOnly = false,
  fixedLanguage = '',
}: {
  items: KnowledgeItem[];
  chapters: Chapter[];
  languages: { id: string; name: string }[];
  base: string;
  locale?: Locale;
  savedOnly?: boolean;
  fixedLanguage?: string;
}) {
  const en = locale === 'en';
  const t = (zh: string, enText: string) => (en ? enText : zh);
  const languagePicker = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (event: KeyboardEvent | PointerEvent) => {
      const picker = languagePicker.current;
      if (!picker?.open) return;
      if (event instanceof KeyboardEvent && event.key === 'Escape') {
        picker.open = false;
        picker.querySelector('summary')?.focus();
      } else if (
        event instanceof PointerEvent &&
        !picker.contains(event.target as Node)
      )
        picker.open = false;
    };
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', close);
    return () => {
      document.removeEventListener('keydown', close);
      document.removeEventListener('pointerdown', close);
    };
  }, []);
  const [query, setQuery] = useState('');
  const [chapter, setChapter] = useState('');
  const [language, setLanguage] = useState('');
  const [against, setAgainst] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const first = fixedLanguage || language;
  const second = fixedLanguage ? language : against;
  const pair = first && second ? [first, second] : [];
  const [view, setView] = useState<StudyMode>('catalog');
  const canReview = savedOnly || onlyFavorites;
  const mode = !second || (view === 'review' && !canReview) ? 'catalog' : view;
  const pairOptions = pair.map((id) => languages.find((l) => l.id === id)!);
  const [ready, setReady] = useState(false);
  const [index, setIndex] = useState<ExampleIndex | null>(null);
  const searching = !!query.trim();
  const needsIndex = searching || mode !== 'catalog';
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const preferences = usePreferences();
  useEffect(() => {
    const restore = () => {
      const p = new URLSearchParams(location.search);
      setQuery(p.get('q') || '');
      setChapter(
        chapters.some((c) => c.id === p.get('chapter')) ? p.get('chapter')! : ''
      );
      const selection = readCatalogLanguages(p, languages, fixedLanguage);
      setLanguage(selection.language);
      setAgainst(selection.against);
      setOnlyFavorites(p.get('saved') === '1');
      const nextView = p.get('view');
      setView(
        nextView === 'sheet' || nextView === 'review' ? nextView : 'catalog'
      );
      setReady(true);
    };
    restore();
    window.addEventListener('popstate', restore);
    window.addEventListener('pageshow', restore);
    return () => {
      window.removeEventListener('popstate', restore);
      window.removeEventListener('pageshow', restore);
    };
  }, [chapters, languages, fixedLanguage]);
  useEffect(() => {
    if (!ready) return;
    const url = new URL(location.href);
    // Old learning-filter links return to the directory; learning records stay untouched.
    url.searchParams.delete('learning');
    for (const [key, value] of Object.entries({
      q: query,
      chapter,
      language,
      with: against,
      view: mode === 'catalog' ? '' : mode,
      saved: onlyFavorites ? '1' : '',
    })) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    history.replaceState(history.state, '', url);
    const alternate =
      document.querySelector<HTMLAnchorElement>('.locale-switch');
    if (alternate) {
      const href = new URL(alternate.href);
      href.search = url.search;
      alternate.href = href.href;
    }
  }, [query, chapter, language, against, onlyFavorites, mode, ready]);
  useEffect(() => {
    if (!needsIndex || index) return;
    const controller = new AbortController();
    fetch(`${base}/knowledge-index.json`, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((data: unknown) => {
        if (!controller.signal.aborted) {
          setIndex(parseIndex(data));
          setFailed(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [needsIndex, index, retry, base]);
  const languageName = (id: string) => languages.find((l) => l.id === id)?.name;
  const topicHref = (href: string) =>
    pair.length ? comparisonHref(base + href, pair) : base + href;
  const scoped = items.filter(
    (item) =>
      (!language || item.languageIds.includes(language)) &&
      (!against || item.languageIds.includes(against)) &&
      (!(savedOnly || onlyFavorites) ||
        hasTopic(preferences.favoriteIdioms, item.id))
  );
  const {
    results: matching,
    matches,
    hits,
  } = searchTopics(
    scoped,
    query,
    index,
    [first, second].filter(Boolean),
    languageName
  );
  const visible = matching.filter(
    (item) => !chapter || item.chapter === chapter
  );
  const groups = searching
    ? [{ id: 'results', title: t('搜索结果', 'Search results'), rows: visible }]
    : chapters.map((c) => ({
        ...c,
        rows: visible.filter((item) => item.chapter === c.id),
      }));
  const reasons: Record<Match, string> = {
    title: t('标题', 'Title'),
    partialTitle: t('标题', 'Title'),
    alias: t('别名匹配', 'Alias match'),
    description: t('摘要', 'Summary'),
    metadata: t('目录信息', 'Catalog'),
    example: t('代码或说明', 'Code or notes'),
  };
  const chooseLanguage = (id: string) => {
    setLanguage(id);
    if (!id || id === against) setView('catalog');
    if (!id || id === against) setAgainst('');
  };
  const reset = () => {
    setQuery('');
    setChapter('');
    chooseLanguage('');
    setOnlyFavorites(false);
  };
  return (
    <div className="knowledge-workspace">
      <aside className="chapter-rail">
        <p className="rail-label">{t('学习目录', 'CONTENTS')}</p>
        <nav aria-label={t('知识章节', 'Knowledge chapters')}>
          <button aria-pressed={!chapter} onClick={() => setChapter('')}>
            {t('全部知识', 'All topics')}
            <span>{matching.length}</span>
          </button>
          {chapters.map((c, n) => (
            <button
              key={c.id}
              aria-pressed={chapter === c.id}
              onClick={() => setChapter(c.id)}
            >
              <span className="chapter-number">
                {String(n + 1).padStart(2, '0')}
              </span>
              {c.title}
              <span>{matching.filter((i) => i.chapter === c.id).length}</span>
            </button>
          ))}
        </nav>
        <p className="rail-note">
          {t(
            '从基础到实际用法，按同一个知识点对照不同语言。',
            'From fundamentals to practical tasks. One topic, many languages.'
          )}
        </p>
      </aside>
      <div className="knowledge-content">
        <div className="knowledge-search">
          <label htmlFor="docs-query">
            {t('搜索知识点', 'Search knowledge')}
          </label>
          <input
            id="docs-query"
            type="search"
            value={query}
            placeholder={t(
              '试试“读文件”、filter 或 JSON.parse',
              'Try “read file”, filter or JSON.parse'
            )}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="knowledge-toolbar">
          {!savedOnly && (
            <div
              className="saved-filter"
              role="group"
              aria-label={t('收藏筛选', 'Saved filter')}
            >
              <button
                aria-pressed={!onlyFavorites}
                onClick={() => setOnlyFavorites(false)}
              >
                {t('全部', 'All')}
              </button>
              <button
                className="icon-action favorite-action"
                aria-label={t('仅看收藏', 'Show saved only')}
                aria-pressed={onlyFavorites}
                onClick={() => setOnlyFavorites(!onlyFavorites)}
              >
                <ActionIcon name="bookmark" />
                <span className="action-tip" aria-hidden="true">
                  {t('仅看收藏', 'Show saved only')}
                </span>
              </button>
            </div>
          )}
          <div className="catalog-comparison" data-active={!!first}>
            {fixedLanguage && <span>{languageName(fixedLanguage)} →</span>}
            <details className="knowledge-language" ref={languagePicker}>
              <summary>
                {language
                  ? languageName(language)
                  : fixedLanguage
                    ? t('选择对照语言', 'Compare with…')
                    : t('筛选与对照语言', 'Filter & compare')}
              </summary>
              <div
                role="group"
                aria-label={t('按语言筛选', 'Filter by language')}
              >
                {!fixedLanguage && (
                  <span className="comparison-hint">
                    {t(
                      '先选一门语言，再选另一门对照',
                      'Pick a language, then add one to compare'
                    )}
                  </span>
                )}
                <button
                  aria-pressed={!language}
                  onClick={() => chooseLanguage('')}
                >
                  {t('全部语言', 'All languages')}
                </button>
                {languages
                  .filter((l) => l.id !== fixedLanguage)
                  .map((l) => (
                    <button
                      key={l.id}
                      aria-pressed={language === l.id}
                      onClick={() => chooseLanguage(l.id)}
                    >
                      {l.name}
                    </button>
                  ))}
              </div>
            </details>
            {language && !fixedLanguage && (
              <>
                {against ? (
                  <button
                    className="swap-languages"
                    aria-label={t('交换对照顺序', 'Swap languages')}
                    title={t('交换对照顺序', 'Swap languages')}
                    onClick={() => {
                      setLanguage(against);
                      setAgainst(language);
                    }}
                  >
                    <span aria-hidden="true">⇄</span>
                  </button>
                ) : (
                  <span aria-hidden="true">→</span>
                )}
                <select
                  aria-label={t('对照语言', 'Compare with')}
                  value={against}
                  onChange={(event) => {
                    setAgainst(event.target.value);
                    if (!event.target.value) setView('catalog');
                  }}
                >
                  <option value="">{t('选择对照语言', 'Compare with…')}</option>
                  {languages
                    .filter((l) => l.id !== language)
                    .map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                </select>
              </>
            )}
          </div>
          <button
            className="reset-knowledge icon-action"
            aria-label={t('重置', 'Reset')}
            onClick={reset}
          >
            <ActionIcon name="reset" />
            <span className="action-tip" aria-hidden="true">
              {t('重置', 'Reset')}
            </span>
          </button>
        </div>
        <div className="knowledge-status" role="status">
          <span>
            {visible.length}{' '}
            {second
              ? t('个共同知识点', 'shared topics')
              : t('个知识点', 'topics')}
            {chapter
              ? ` · ${chapters.find((c) => c.id === chapter)?.title}`
              : ''}
          </span>
          <span>
            {
              items.filter((i) => hasTopic(preferences.favoriteIdioms, i.id))
                .length
            }
            /{items.length} {t('已收藏', 'saved')}
          </span>
        </div>
        {second ? (
          <StudyTools
            locale={locale}
            base={base}
            pair={pairOptions}
            items={visible}
            mode={mode}
            canReview={canReview}
            change={setView}
          />
        ) : (
          savedOnly &&
          visible.length > 0 && (
            <p className="doc-context">
              {t(
                '选择两门语言，即可用收藏自测或下载速查表。',
                'Choose two languages to review saved topics or download a cheat sheet.'
              )}
            </p>
          )
        )}
        {needsIndex && failed && (
          <p role="status">
            {mode !== 'catalog'
              ? t(
                  '示例加载失败，请重试或切回目录。',
                  'Could not load examples. Retry or return to Topics.'
                )
              : t(
                  '全文搜索暂不可用，仍可搜索标题、别名与摘要。',
                  'Full-text search unavailable. Titles, aliases and summaries still work.'
                )}{' '}
            <button onClick={() => setRetry((n) => n + 1)}>
              {t('重试', 'Retry')}
            </button>
          </p>
        )}
        {!visible.length && (
          <section className="knowledge-empty">
            <h2>{t('没有匹配的知识点', 'No matching topics')}</h2>
            <p>
              {t(
                '试试其他关键词，或清除筛选。未收录不代表语言不支持。',
                'Try another term or clear filters. Missing coverage does not mean unsupported.'
              )}
            </p>
            {chapter && matching.length > 0 ? (
              <button onClick={() => setChapter('')}>
                {t(
                  `查看其他章节的 ${matching.length} 项结果`,
                  `Show ${matching.length} results in other chapters`
                )}
              </button>
            ) : (
              searching &&
              scoped.some((item) => !chapter || item.chapter === chapter) && (
                <button
                  onClick={() => {
                    setQuery('');
                    document.getElementById('docs-query')?.focus();
                  }}
                >
                  {t('仅清除搜索词', 'Clear search only')}
                </button>
              )
            )}
            <button onClick={reset}>{t('清除筛选', 'Clear filters')}</button>
          </section>
        )}
        {mode !== 'catalog' &&
          visible.length > 0 &&
          (index ? (
            <StudyView
              index={index}
              items={visible}
              pair={pairOptions}
              base={base}
              locale={locale}
              mode={mode}
            />
          ) : (
            !failed && (
              <p role="status">{t('正在加载示例…', 'Loading examples…')}</p>
            )
          ))}
        {mode === 'catalog' &&
          groups.map(({ id, title, rows }, n) => {
            return (
              rows.length > 0 && (
                <section
                  className="knowledge-chapter"
                  key={id}
                  aria-labelledby={`chapter-${id}`}
                >
                  <header className={searching ? 'sr-only' : undefined}>
                    {!searching && (
                      <span className="chapter-number">
                        {String(n + 1).padStart(2, '0')}
                      </span>
                    )}
                    <h2 id={`chapter-${id}`}>{title}</h2>
                    <span>{rows.length}</span>
                  </header>
                  <ul>
                    {rows.map((item) => {
                      const hit = hits.get(item.id);
                      return (
                        <li key={item.id} data-knowledge-id={item.id}>
                          <div className="knowledge-row-text">
                            <a
                              className="knowledge-title"
                              href={topicHref(item.href)}
                            >
                              {item.title}
                              <span aria-hidden="true">→</span>
                            </a>
                            <p>{item.description}</p>
                            {hit && (
                              <a
                                className="example-hit"
                                href={
                                  comparisonHref(
                                    base +
                                      (hit.supplement && item.example
                                        ? item.example.href
                                        : item.href),
                                    pair.length ? pair : [hit.languageId]
                                  ) +
                                  '#heading-' +
                                  hit.languageId
                                }
                              >
                                <strong>{languageName(hit.languageId)}</strong>
                                <code>{hit.line}</code>
                              </a>
                            )}
                            <div className="knowledge-meta">
                              {searching && (
                                <span className="search-match">
                                  {
                                    chapters.find((c) => c.id === item.chapter)
                                      ?.title
                                  }
                                  {' · '}
                                  {reasons[matches.get(item.id)!]}
                                </span>
                              )}
                              <span
                                title={item.languageIds
                                  .map(
                                    (id) =>
                                      languages.find((l) => l.id === id)?.name
                                  )
                                  .join(', ')}
                              >
                                {item.languageIds.length}{' '}
                                {t('种语言可对照', 'languages to compare')}
                              </span>
                              {item.notApplicable
                                ?.filter((id) => id === first || id === second)
                                .map((id) => (
                                  <span key={id} className="coverage-note">
                                    {languageName(id)} ·{' '}
                                    {t('该机制不适用', 'Not applicable')}
                                  </span>
                                ))}
                              {item.example && (
                                <a href={topicHref(item.example.href)}>
                                  {item.example.title}
                                </a>
                              )}
                            </div>
                          </div>
                          <FavoriteButton
                            id={item.id}
                            title={item.title}
                            locale={locale}
                          />
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )
            );
          })}
        <p className="doc-context">
          {t(
            '目录持续补充中，不是完整语言手册。只统计已收录实现，未收录不代表不支持。',
            'This directory is growing, not an exhaustive manual. Counts show collected implementations, not language capabilities.'
          )}
        </p>
      </div>
    </div>
  );
}
