import { useEffect, useState } from 'react';
import { comparisonHref, comparisonIds } from '../lib/comparison';
import { useLearned } from '../lib/learned';
import {
  comparisonChanged,
  studyRoute,
  studyProgress,
  type StudyTopic,
} from '../lib/study';
import { text, type Locale } from '../lib/ui-i18n';

export default function StudyNavigation({
  topics,
  languages,
  topic,
  base,
  locale,
}: {
  topics: StudyTopic[];
  languages: { id: string; name: string }[];
  topic: string;
  base: string;
  locale: Locale;
}) {
  const [ids, setIds] = useState<string[]>([]);
  const { ids: learned } = useLearned();
  useEffect(() => {
    const restore = () =>
      setIds(
        comparisonIds(
          document.querySelector<HTMLElement>('.code-grid')?.dataset.reading ??
            null,
          languages
        )
      );
    restore();
    window.addEventListener(comparisonChanged, restore);
    return () => window.removeEventListener(comparisonChanged, restore);
  }, [languages]);
  if (!ids.length) return null;
  const { route, previous, next, position } = studyRoute(topics, topic, ids);
  if (position < 0) return null;
  const { done } = studyProgress(route, learned);
  const t = (zh: string, en: string) => text(locale, zh, en);
  return (
    <nav
      className="study-navigation"
      aria-label={t('连续阅读', 'Study navigation')}
    >
      <p>
        <strong>
          {ids
            .map((id) => languages.find((l) => l.id === id)?.name)
            .join(' → ')}
        </strong>
        <span>
          {position + 1} / {route.length}
        </span>
        <span>{t(`已学会 ${done} 项`, `${done} learned`)}</span>
      </p>
      <div>
        {previous && (
          <a rel="prev" href={comparisonHref(base + previous.href, ids)}>
            ← {t('上一项', 'Previous')} · {previous.title}
          </a>
        )}
        {next && (
          <a rel="next" href={comparisonHref(base + next.href, ids)}>
            {t('下一项', 'Next')} · {next.title} →
          </a>
        )}
      </div>
    </nav>
  );
}
