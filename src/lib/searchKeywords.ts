type ProductSearchKeywordInput = {
  name: string;
  category?: string;
  tags?: string[];
  occasion?: string[];
  recipient?: string[];
};

const recipientAliases: Record<string, string[]> = {
  mom: ["mom", "mother", "mummy"],
  dad: ["dad", "father", "papa"],
  partner: ["partner", "wife", "husband", "girlfriend", "boyfriend"],
  friend: ["friend", "best friend"],
  colleague: ["colleague", "coworker"],
  child: ["child", "kid", "kids"],
  grandparent: ["grandparent", "grandma", "grandpa"],
  sibling: ["sibling", "brother", "sister"],
  boss: ["boss", "manager"],
  anyone: ["anyone", "everyone"],
};

function normalizeToken(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function uniqueKeywords(values: string[]): string[] {
  const seen = new Set<string>();
  const output: string[] = [];

  for (const value of values) {
    const normalized = normalizeToken(value);
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    output.push(normalized);
  }

  return output;
}

export function generateSearchKeywords(input: ProductSearchKeywordInput): string[] {
  const name = normalizeToken(input.name);
  const category = input.category ? normalizeToken(input.category) : "";
  const tags = (input.tags ?? []).map(normalizeToken).filter(Boolean);
  const occasions = (input.occasion ?? []).map(normalizeToken).filter(Boolean);
  const recipients = (input.recipient ?? []).map(normalizeToken).filter(Boolean);

  const categoryGift = category ? `${category} gift` : "gift";
  const rawKeywords: string[] = [name, categoryGift, "gift", ...tags];

  for (const recipient of recipients) {
    const aliases = recipientAliases[recipient] ?? [recipient];
    for (const alias of aliases) {
      rawKeywords.push(`gift for ${alias}`);
      rawKeywords.push(`${alias} gift`);
      if (category) {
        rawKeywords.push(`${category} gift for ${alias}`);
      }
    }
  }

  for (const occasion of occasions) {
    rawKeywords.push(`${occasion} gift`);
    rawKeywords.push(`${occasion} present`);
    if (category) {
      rawKeywords.push(`${occasion} ${category} gift`);
    }

    for (const recipient of recipients) {
      const aliases = recipientAliases[recipient] ?? [recipient];
      for (const alias of aliases) {
        rawKeywords.push(`${occasion} gift for ${alias}`);
      }
    }
  }

  return uniqueKeywords(rawKeywords).slice(0, 20);
}
