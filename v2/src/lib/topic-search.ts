import { findExample, type ExampleIndex } from './example-index';
import type { KnowledgeItem } from './knowledge';

// Exact alternative queries only. A short alias such as "map" must not
// elevate every mention of Map, HashMap or a key-value mapping.
export const topicAliases: Record<string, string[]> = {
  'array-map': [
    'map',
    'array.map',
    'array.prototype.map',
    'array map',
    'map array',
    '列表映射',
    '数组转换',
    '数组翻倍',
  ],
  'array-filter': [
    'filter',
    'array.filter',
    'array.prototype.filter',
    'array filter',
    'filter array',
    'filter list',
    '筛偶数',
    '筛选偶数',
    '筛选数组',
    '数组筛选',
    '列表过滤',
    '过滤数组',
  ],
  'feature:loops': [
    'for loop',
    'while loop',
    '遍历数组',
    '数组遍历',
    '循环遍历',
  ],
  'feature:python-comprehensions': [
    'list comprehension',
    'list comprehensions',
    '列表推导',
  ],
  'feature:key-value-maps': [
    'dictionary',
    'hash map',
    'hashmap',
    '哈希表',
    '字典',
    '键值对',
  ],
  'feature:string-length': ['string length', '字符数', '字符串长度'],
  'feature:read-text-file': [
    'read file',
    'read a file',
    'read text file',
    'readfile',
    '读文件',
    '读取文件',
    '读取文本',
    '读文本文件',
  ],
  'feature:write-text-file': [
    'write file',
    'write a file',
    'write text file',
    'writefile',
    '写文件',
    '写入文件',
    '写入文本',
    '写文本文件',
  ],
  'feature:compose-path': ['join path', 'path.join', '路径拼接', '拼接路径'],
  'feature:split-path': ['split path', 'path.split', '路径拆分', '拆分路径'],
  'feature:http-get': [
    'http request',
    'http get',
    'get request',
    'fetch',
    'http 请求',
    'http请求',
    'get 请求',
    'get请求',
    '发请求',
    '网络请求',
  ],
  'feature:json': [
    'json',
    'json.parse',
    'json.stringify',
    'parse json',
    'json解析',
    '解析json',
    'json序列化',
  ],
  'feature:closures': ['closure', '闭包'],
  'error-handling': ['try catch', 'try/catch', '异常处理', '捕获异常'],
  'async-await': ['async', 'await', 'async await', '异步编程'],
};

const priority = [
  'title',
  'alias',
  'partialTitle',
  'description',
  'metadata',
  'example',
] as const;
export type Match = (typeof priority)[number];

// Topic-level aliases remain useful across language pairs. API spellings
// that belong to specific languages must not leak into unrelated pairs.
const apiLanguages = new Map<string, string[]>();
for (const api of [
  'array.map',
  'array.filter',
  'array.prototype.map',
  'array.prototype.filter',
  'fetch',
  'json.stringify',
]) {
  apiLanguages.set(api, ['javascript', 'typescript']);
}
apiLanguages.set('json.parse', ['javascript', 'typescript', 'ruby']);
apiLanguages.set('path.join', ['javascript', 'typescript', 'go', 'python']);
apiLanguages.set('path.split', ['python', 'go']);
apiLanguages.set('readfile', ['javascript', 'typescript', 'go']);
apiLanguages.set('writefile', ['javascript', 'typescript', 'go']);

function matchTopic(
  item: KnowledgeItem,
  term: string,
  languages: string[],
  languageName: (id: string) => string | undefined
): Match | undefined {
  const title = item.title.toLowerCase();
  if (title === term) return 'title';
  const owners = apiLanguages.get(term);
  if (
    topicAliases[item.id]?.includes(term) &&
    (!owners ||
      !languages.length ||
      owners.some((id) => languages.includes(id)))
  )
    return 'alias';
  if (title.includes(term)) return 'partialTitle';
  if (item.description.toLowerCase().includes(term)) return 'description';
  if (
    item.search.includes(term) ||
    item.languageIds.some(
      (id) =>
        (!languages.length || languages.includes(id)) &&
        (id.includes(term) || languageName(id)?.toLowerCase().includes(term))
    )
  )
    return 'metadata';
}

export function searchTopics(
  items: KnowledgeItem[],
  query: string,
  index: ExampleIndex | null,
  languages: string[] = [],
  languageName: (id: string) => string | undefined = (id) => id
) {
  const term = query.trim().toLowerCase();
  const matches = new Map<string, Match>();
  const hits = new Map<string, NonNullable<ReturnType<typeof findExample>>>();
  if (!term) return { results: items, matches, hits };

  // Keep curriculum order within each relevance level.
  const groups = new Map<Match, KnowledgeItem[]>();
  for (const item of items) {
    let match = matchTopic(item, term, languages, languageName);
    if (!match || match === 'alias') {
      const hit = findExample(index?.get(item.id), term, languages);
      if (hit) hits.set(item.id, hit);
      if (!hit && !match) continue;
      match ??= 'example';
    }
    matches.set(item.id, match);
    const group = groups.get(match) ?? [];
    group.push(item);
    groups.set(match, group);
  }
  return {
    results: priority.flatMap((key) => groups.get(key) ?? []),
    matches,
    hits,
  };
}
