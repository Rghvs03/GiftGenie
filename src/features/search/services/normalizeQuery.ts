const FILLER_PREFIXES = [
  /^\s*(please\s+)?(i\s+want\s+to|i\s+want)\s+(a\s+|an\s+)?/i,
  /^\s*(please\s+)?(show\s+me|find\s+me|give\s+me)\s+/i,
  /^\s*(please\s+)?(can\s+you|could\s+you|would\s+you)\s+/i,
  /^\s*(please\s+)?(help\s+me\s+find)\s+/i,
];

export function normalizeQuery(input: string): string {
  let query = input.trim().toLowerCase();
  if (!query) return '';

  let changed = true;
  while (changed) {
    changed = false;
    for (const pattern of FILLER_PREFIXES) {
      const next = query.replace(pattern, '');
      if (next !== query) {
        query = next;
        changed = true;
      }
    }
  }

  query = query.replace(/[?!.,]+/g, ' ');
  query = query.replace(/\s+/g, ' ').trim();

  return query;
}
