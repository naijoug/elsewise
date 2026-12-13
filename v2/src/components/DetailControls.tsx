import { comparisonHref, comparisonIds } from '../lib/comparison';
import { comparisonChanged } from '../lib/study';
import ActionIcon from './ActionIcon';
import { hasTopic, toggledTopic } from '../lib/knowledge-identity';
import { text, type Locale } from '../lib/ui-i18n';
import { useEffect, useRef, useState } from 'react';
import { usePreferences, updatePreferences } from '../lib/preferences';
import LearnedButton, { LearnedNotice } from './LearnedButton';
type Option = { id: string; name: string };
// Astro owns these static links. Preserve the base path and existing chapter filters.
function syncReadingLinks(ids: string[]) {
  document
    .querySelectorAll<HTMLAnchorElement>(
      '.locale-switch, .docs-sidebar li a, [data-reading-links] a'
    )
    .forEach((link) => {
      link.setAttribute('href', comparisonHref(link.href, ids));
    });
  document
    .querySelectorAll<HTMLAnchorElement>(
      '.directory-back, .docs-sidebar h2 a, .topic-path > a'
    )
    .forEach((link) => {
      const url = new URL(link.href);
      if (ids.length === 2) {
        url.searchParams.set('language', ids[0]);
        url.searchParams.set('with', ids[1]);
      } else {
        url.searchParams.delete('language');
        url.searchParams.delete('with');
      }
      link.setAttribute('href', url.pathname + url.search + url.hash);
    });
}

export default function DetailControls({
  idiomId,
  options,
  languages = options,
  subject,
  locale = 'zh',
}: {
  idiomId: string;
  subject?: string;
  locale?: Locale;
  options: Option[];
  languages?: Option[];
}) {
  const preferences = usePreferences();
  const [requested, setRequested] = useState<string[]>([]);
  useEffect(() => {
    const restore = () => {
      const raw = new URLSearchParams(location.search).get('compare');
      const ids = comparisonIds(raw, languages);
      setRequested(ids);
      syncReadingLinks(ids);
    };
    restore();
    window.addEventListener('popstate', restore);
    window.addEventListener('pageshow', restore);
    return () => {
      window.removeEventListener('popstate', restore);
      window.removeEventListener('pageshow', restore);
    };
  }, [languages]);

  function changeComparison(ids: string[]) {
    history.replaceState(history.state, '', comparisonHref(location.href, ids));
    setRequested(ids);
    syncReadingLinks(ids);
  }
  const [query, setQuery] = useState('');
  const pickerRef = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const picker = pickerRef.current;
    if (!picker) return;
    const dismiss = (event: PointerEvent) => {
      if (!picker.contains(event.target as Node)) picker.open = false;
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, []);
  const hasExample = (id: string) => options.some((option) => option.id === id);
  const missing = requested.filter((id) => !hasExample(id));
  const available = (
    requested.length ? requested : preferences.selectedLanguages
  ).filter(hasExample);
  const initial = ['python', 'javascript', 'go'].filter((id) =>
    options.some((option) => option.id === id)
  );
  const selected = available.length
    ? available
    : initial.length >= 2
      ? initial
      : options.slice(0, 2).map((option) => option.id);
  const visibleOptions = options.filter((option) =>
    `${option.name} ${option.id}`
      .toLocaleLowerCase()
      .includes(query.trim().toLocaleLowerCase())
  );
  const favorite = hasTopic(preferences.favoriteIdioms, idiomId);
  useEffect(() => {
    const grid = document.querySelector<HTMLElement>('.code-grid');
    if (grid) {
      grid.dataset.columns = String(selected.length);
      const reading = (requested.length ? requested : selected).join(',');
      if (grid.dataset.reading !== reading) {
        grid.dataset.reading = reading;
        window.dispatchEvent(new Event(comparisonChanged));
      }
    }
    document
      .querySelectorAll<HTMLElement>('[data-language-card]')
      .forEach((card) => {
        const index = selected.indexOf(card.dataset.languageCard || '');
        card.hidden = index < 0;
        card.style.order = String(index);
      });
  }, [selected, requested]);
  function toggle(id: string) {
    const next = selected.includes(id)
      ? selected.filter((value) => value !== id)
      : [...selected, id];
    if (next.length) {
      const otherTopics = preferences.selectedLanguages.filter(
        (value) => !options.some((option) => option.id === value)
      );
      changeComparison(next);
      updatePreferences({ selectedLanguages: [...next, ...otherTopics] });
    }
  }
  const favoriteLabel = favorite
    ? text(locale, '已收藏', 'Favorited')
    : text(locale, `收藏${subject || '文档'}`, 'Favorite');
  return (
    <div className="detail-controls">
      <div>
        <h2>{text(locale, '对比语言', 'Compare languages')}</h2>
      </div>
      <div className="selection-chips">
        {selected.map((id) => {
          const name = options.find((option) => option.id === id)!.name;
          return (
            <div key={id} className="selection-chip">
              <button
                aria-label={text(
                  locale,
                  `查看 ${name} 示例`,
                  `View ${name} example`
                )}
                onClick={() => {
                  const heading = document.getElementById(`heading-${id}`);
                  const card = heading?.closest<HTMLElement>(
                    '[data-language-card]'
                  );
                  const grid = card?.closest<HTMLElement>('.code-grid');
                  if (grid && card) grid.scrollLeft = card.offsetLeft;
                  heading?.querySelector('a')?.focus();
                }}
              >
                {name}
              </button>
              <button
                className="remove-language"
                disabled={selected.length === 1}
                aria-label={text(locale, `移除 ${name}`, `Remove ${name}`)}
                onClick={() => toggle(id)}
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>
          );
        })}
      </div>
      <details
        className="language-picker"
        ref={pickerRef}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && pickerRef.current?.open) {
            pickerRef.current.open = false;
            pickerRef.current.querySelector('summary')?.focus();
          }
        }}
      >
        <summary>
          <span aria-hidden="true">＋ </span>
          <span>{text(locale, '选择语言', 'Choose languages')}</span>{' '}
          <span className="sr-only">
            {selected
              .map(
                (id) => options.find((option) => option.id === id)?.name || id
              )
              .join(', ')}
          </span>
        </summary>
        <div className="picker-panel">
          <div className="toolbar">
            <input
              type="search"
              aria-label={text(
                locale,
                '搜索对比语言',
                'Search comparison languages'
              )}
              placeholder={text(locale, '搜索语言名称…', 'Search languages…')}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <button
              className="icon-action"
              aria-label={text(locale, '恢复默认', 'Reset selection')}
              onClick={() => {
                setQuery('');
                changeComparison([]);
                updatePreferences({ selectedLanguages: [] });
              }}
            >
              <ActionIcon name="reset" />
              <span className="action-tip" aria-hidden="true">
                {text(locale, '恢复默认', 'Reset selection')}
              </span>
            </button>
          </div>
          {!visibleOptions.length && (
            <p role="status">
              {text(
                locale,
                '没有匹配的已收录语言，试试其他名称。',
                'No matching languages in this document. Try another name.'
              )}
            </p>
          )}
          <div
            className="language-options"
            role="group"
            aria-label={text(locale, '对比语言', 'Compare languages')}
          >
            {visibleOptions.map((option) => (
              <button
                key={option.id}
                aria-pressed={selected.includes(option.id)}
                disabled={selected.length === 1 && selected.includes(option.id)}
                onClick={() => toggle(option.id)}
              >
                {option.name}
              </button>
            ))}
          </div>
        </div>
      </details>
      <div className="topic-actions">
        <button
          className="icon-action favorite-action"
          aria-label={favoriteLabel}
          aria-pressed={favorite}
          onClick={() =>
            updatePreferences({
              favoriteIdioms: toggledTopic(preferences.favoriteIdioms, idiomId),
            })
          }
        >
          <ActionIcon name="bookmark" />
          <span className="action-tip" aria-hidden="true">
            {favoriteLabel}
          </span>
        </button>
        <LearnedButton id={idiomId} locale={locale} />
      </div>
      {missing.length > 0 && (
        <p role="status" className="comparison-missing">
          {missing
            .map((id) => languages.find((l) => l.id === id)?.name)
            .join(', ')}
          {' · '}
          {text(
            locale,
            '本题尚未收录，暂时隐藏。',
            'Not listed for this topic.'
          )}
          {!available.length &&
            text(locale, '当前显示默认示例。', ' Showing default examples.')}
        </p>
      )}
      <LearnedNotice locale={locale} />
      <span className="sr-only" role="status">
        {text(
          locale,
          `已选择 ${selected.length} 种语言`,
          `${selected.length} languages selected`
        )}
      </span>
    </div>
  );
}
