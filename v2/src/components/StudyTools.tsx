import { useEffect, useState } from 'react';
import type { Example, ExampleIndex } from '../lib/example-index';
import type { KnowledgeItem } from '../lib/knowledge';
import { useLearned } from '../lib/learned';
import { comparisonHref } from '../lib/comparison';
import { studyProgress } from '../lib/study';
import { text, type Locale } from '../lib/ui-i18n';
import { downloadSheet } from '../lib/download-sheet';

export type StudyMode = 'catalog' | 'sheet' | 'review';
type Language = { id: string; name: string };
type Props = {
  locale: Locale;
  pair: Language[];
  items: KnowledgeItem[];
  base: string;
};
type Row = { item: KnowledgeItem; examples: (Example | undefined)[] };

export function StudyTools({
  locale,
  items,
  base,
  pair,
  mode,
  change,
  canReview,
}: Props & {
  mode: StudyMode;
  change: (mode: StudyMode) => void;
  canReview: boolean;
}) {
  const { ids } = useLearned();
  const { done, next } = studyProgress(items, ids);
  const t = (zh: string, en: string) => text(locale, zh, en);
  return (
    <div className="study-tools">
      <div role="group" aria-label={t('阅读方式', 'Reading mode')}>
        <button
          aria-pressed={mode === 'catalog'}
          onClick={() => change('catalog')}
        >
          {t('目录', 'Topics')}
        </button>
        <button aria-pressed={mode === 'sheet'} onClick={() => change('sheet')}>
          {t('速查表', 'Cheat sheet')}
        </button>
        {canReview && (
          <button
            aria-pressed={mode === 'review'}
            onClick={() => change('review')}
          >
            {t('收藏自测', 'Review saved')}
          </button>
        )}
      </div>
      {items.length > 0 && (
        <div className="study-progress">
          <progress
            max={items.length}
            value={done}
            aria-label={t('当前学习进度', 'Current progress')}
          />
          <span>
            {t('已学会', 'Learned')} {done}/{items.length}
          </span>
          {next && (
            <a
              href={comparisonHref(
                base + next.href,
                pair.map((l) => l.id)
              )}
            >
              {t(done ? '继续阅读' : '开始阅读', done ? 'Continue' : 'Start')} ·{' '}
              {next.title} →
            </a>
          )}
        </div>
      )}
    </div>
  );
}

function Review({
  rows,
  pair,
  locale,
  base,
}: Pick<Props, 'pair' | 'locale' | 'base'> & { rows: Row[] }) {
  const [step, setStep] = useState(0);
  const [revealed, show] = useState(false);
  const t = (zh: string, en: string) => text(locale, zh, en);
  const cards = rows.filter(({ examples }) =>
    examples.every((e) => e?.code.trim() && !e.unavailable)
  );
  if (!cards.length)
    return (
      <p role="status">
        {t(
          '当前收藏中没有两门语言都有可用示例的题目。',
          'No saved topics have usable examples in both languages.'
        )}
      </p>
    );
  const { item, examples } = cards[step];
  function move(n: number) {
    show(false);
    setStep(n);
  }
  return (
    <section className="review-card" aria-label={t('收藏自测', 'Review saved')}>
      <div aria-live="polite">
        <small>
          {step + 1} / {cards.length}
          {cards.length !== rows.length &&
            t(
              ` · 已跳过 ${rows.length - cards.length} 个缺少可用示例的主题`,
              ` · Skipped ${rows.length - cards.length} without paired examples`
            )}
        </small>
        <h2>{item.title}</h2>
        <p>{item.description}</p>
        <h3>{pair[0].name}</h3>
        <pre tabIndex={0}>
          <code>{examples[0]!.code}</code>
        </pre>
        {revealed && (
          <>
            <h3>{pair[1].name}</h3>
            <pre tabIndex={0}>
              <code>{examples[1]!.code}</code>
            </pre>
            <a
              href={comparisonHref(
                base + item.href,
                pair.map((l) => l.id)
              )}
            >
              {t('查看完整对照', 'Read full comparison')} →
            </a>
          </>
        )}
      </div>
      <div className="review-actions">
        <button disabled={!step} onClick={() => move(step - 1)}>
          {t('上一题', 'Previous')}
        </button>
        <button aria-expanded={revealed} onClick={() => show(!revealed)}>
          {revealed
            ? t('隐藏答案', 'Hide answer')
            : t('显示答案', 'Reveal answer') + ' · ' + pair[1].name}
        </button>
        {step + 1 < cards.length ? (
          <button onClick={() => move(step + 1)}>{t('下一题', 'Next')}</button>
        ) : (
          <button onClick={() => move(0)}>{t('重新开始', 'Restart')}</button>
        )}
      </div>
    </section>
  );
}

export function StudyView({
  locale,
  items,
  pair,
  base,
  index,
  mode,
}: Props & { index: ExampleIndex; mode: StudyMode }) {
  const t = (zh: string, en: string) => text(locale, zh, en);
  useEffect(() => {
    if (mode !== 'sheet') return;
    let closed: HTMLDetailsElement[] = [];
    const expand = () => {
      closed = Array.from(
        document.querySelectorAll<HTMLDetailsElement>(
          '#print-sheet details:not([open])'
        )
      );
      closed.forEach((el) => (el.open = true));
    };
    const restore = () => closed.forEach((el) => (el.open = false));
    window.addEventListener('beforeprint', expand);
    window.addEventListener('afterprint', restore);
    return () => {
      window.removeEventListener('beforeprint', expand);
      window.removeEventListener('afterprint', restore);
    };
  }, [mode]);
  const rows = items.map((item) => ({
    item,
    examples: pair.map((l) =>
      index.get(item.id)?.find((e) => e.languageId === l.id && !e.supplement)
    ),
  }));
  const ids = pair.map((l) => l.id);
  if (mode === 'review')
    return (
      <Review
        key={[...ids, ...items.map((i) => i.id)].join(',')}
        rows={rows}
        pair={pair}
        locale={locale}
        base={base}
      />
    );
  const title = pair.map((l) => l.name).join(' → ');
  return (
    <section className="study-sheet" aria-label={t('速查表', 'Cheat sheet')}>
      <div className="sheet-actions">
        <button onClick={() => downloadSheet(locale, ids)}>
          {t('下载离线 HTML', 'Download HTML')}
        </button>
        <button onClick={() => window.print()}>
          {t('打印 / PDF', 'Print / PDF')}
        </button>
      </div>
      <div id="print-sheet">
        <h2>{title}</h2>
        <p>
          {t(
            '简写仅展示用法。展开查看完整示例，代码未在本站执行。',
            'Short forms show usage. Expand for full examples. Code is not run here.'
          )}
        </p>
        <table>
          <thead>
            <tr>
              <th scope="col">{t('知识点', 'Topic')}</th>
              {pair.map((l) => (
                <th scope="col" key={l.id}>
                  {l.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ item, examples }) => (
              <tr key={item.id}>
                <th scope="row">
                  <a href={comparisonHref(base + item.href, ids)}>
                    {item.title}
                  </a>
                </th>
                {examples.map((e, i) => (
                  <td key={ids[i]}>
                    <strong className="mobile-language">{pair[i].name}</strong>
                    {e?.unavailable ? (
                      <p>
                        {item.notApplicable?.includes(ids[i])
                          ? t('该机制不适用', 'Not applicable')
                          : t('尚未收录', 'Not documented')}
                      </p>
                    ) : e?.code ? (
                      <>
                        {e.shortForm ? (
                          <code>{e.shortForm}</code>
                        ) : (
                          <p>{e.notes.split('\n')[0]}</p>
                        )}
                        <details>
                          <summary>{t('完整示例', 'Full example')}</summary>
                          <pre tabIndex={0}>
                            <code>{e.code}</code>
                          </pre>
                        </details>
                      </>
                    ) : (
                      <p>{t('尚未收录', 'Not documented')}</p>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
