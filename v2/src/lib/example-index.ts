// Only loaded on a search, a comparison table or a review session.
export type Example = {
  languageId: string;
  code: string;
  notes: string;
  unavailable?: boolean;
  supplement?: boolean;
  shortForm?: string;
};
export type ExampleIndex = Map<string, Example[]>;

export function parseIndex(value: unknown): ExampleIndex {
  if (!Array.isArray(value) || !value.length) throw Error('Empty topic index');
  const index: ExampleIndex = new Map();
  for (const row of value) {
    if (
      typeof row?.id !== 'string' ||
      !Array.isArray(row.examples) ||
      !row.examples.every(
        (e: Example) =>
          typeof e?.languageId === 'string' &&
          typeof e.code === 'string' &&
          typeof e.notes === 'string' &&
          (e.shortForm === undefined || typeof e.shortForm === 'string')
      )
    ) {
      throw Error('Invalid topic index');
    }
    index.set(row.id, row.examples);
  }
  return index;
}

export function findExample(
  examples: Example[] | undefined,
  term: string,
  languages: string[]
) {
  if (!examples) return;
  const candidates = languages.length
    ? languages.flatMap((id) => examples.filter((e) => e.languageId === id))
    : examples;
  for (const field of ['code', 'notes'] as const) {
    for (const example of candidates) {
      const value = example[field];
      const pos = value.toLowerCase().indexOf(term);
      if (pos < 0) continue;
      const start = Math.max(value.lastIndexOf('\n', pos) + 1, pos - 36);
      const end = value.indexOf('\n', pos + term.length);
      const line = value.slice(start, end < 0 ? undefined : end).trim();
      return {
        languageId: example.languageId,
        supplement: example.supplement,
        line: line.length > 128 ? line.slice(0, 125) + '…' : line,
      };
    }
  }
}
