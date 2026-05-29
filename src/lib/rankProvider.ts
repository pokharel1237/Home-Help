import { levenshtein } from "./levenshtein";

export function rankProvider(provider: { name: string; category: string }, query: string): number {
  const name = provider.name.toLowerCase();
  const category = provider.category.toLowerCase();
  const q = query.toLowerCase();

  const nameScore = levenshtein(name, q);
  const categoryScore = levenshtein(category, q);

  let score = nameScore * 0.6 + categoryScore * 0.4;

  if (name.includes(q) || category.includes(q)) {
    score -= 1.5;
  }

  return score;
}