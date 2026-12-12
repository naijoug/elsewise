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

function matchTopic(
  item: KnowledgeItem,
  term: string,
  fullText?: string
): Match | undefined {
  const title = item.title.toLowerCase();
  if (title === term) return 'title';
  if (topicAliases[item.id]?.includes(term)) return 'alias';
  if (title.includes(term)) return 'partialTitle';
  if (item.description.toLowerCase().includes(term)) return 'description';
  if (item.search.includes(term)) return 'metadata';
  if (fullText?.includes(term)) return 'example';
}

export function searchTopics(
  items: KnowledgeItem[],
  query: string,
  index: ReadonlyMap<string, string> | null
) {
  const term = query.trim().toLowerCase();
  const matches = new Map<string, Match>();
  if (!term) return { results: items, matches };

  // Keep curriculum order within each relevance level.
  const groups = new Map<Match, KnowledgeItem[]>();
  for (const item of items) {
    const match = matchTopic(item, term, index?.get(item.id));
    if (!match) continue;
    matches.set(item.id, match);
    const group = groups.get(match) ?? [];
    group.push(item);
    groups.set(match, group);
  }
  return { results: priority.flatMap((key) => groups.get(key) ?? []), matches };
}
