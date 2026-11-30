/** Simple relatedness: same category first, then shared tags. */
export function related<T extends { id: string; category: string; tags: string[] }>(item: T, pool: T[], n = 3): T[] {
  return pool
    .filter((p) => p.id !== item.id)
    .map((p) => ({
      p,
      score: (p.category === item.category ? 3 : 0) + p.tags.filter((t) => item.tags.includes(t)).length,
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((x) => x.p);
}

/** Rough reading time from markdown text (works for English and Amharic). */
export function readingMinutes(text: string) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
