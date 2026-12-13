import type { KnowledgeItem } from './knowledge';
import { hasTopic } from './knowledge-identity';

export type StudyTopic = Pick<
  KnowledgeItem,
  'id' | 'title' | 'href' | 'languageIds'
>;
export const comparisonChanged = 'elsewise:comparison';

export function studyProgress(items: StudyTopic[], learned: string[]) {
  const remaining = items.filter((item) => !hasTopic(learned, item.id));
  return { done: items.length - remaining.length, next: remaining[0] };
}

export function studyRoute(
  items: StudyTopic[],
  id: string,
  languages: string[]
) {
  const current = items.find((item) => hasTopic([id], item.id));
  const route = items.filter((item) =>
    languages.every((lang) => item.languageIds.includes(lang))
  );
  const position = current ? route.indexOf(current) : -1;
  return {
    route,
    position,
    previous: position > 0 ? route[position - 1] : undefined,
    next: position >= 0 ? route[position + 1] : undefined,
  };
}
