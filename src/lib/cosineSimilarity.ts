export function getTopCategories(
  userHistory: string[],
  allUserHistories: string[][],
  topK = 2
): string[] {
  const allCategories = Array.from(new Set(allUserHistories.flat()));
  const userVector = categoryVector(userHistory, allCategories);

  const scores = allUserHistories.map(history => {
    const otherVector = categoryVector(history, allCategories);
    return cosineSimilarity(userVector, otherVector);
  });

  const categoryScores: Record<string, number> = {};

  allUserHistories.forEach((history, idx) => {
    history.forEach(category => {
      categoryScores[category] = (categoryScores[category] || 0) + scores[idx];
    });
  });

  // Sort categories by total score
  const sorted = Object.entries(categoryScores)
    .sort((a, b) => b[1] - a[1])
    .map(([category]) => category);

  return sorted.slice(0, topK);
}

function categoryVector(history: string[], allCategories: string[]): number[] {
  return allCategories.map(cat => history.includes(cat) ? 1 : 0);
}

function cosineSimilarity(a: number[], b: number[]): number {
  const dot = a.reduce((sum, ai, i) => sum + ai * b[i], 0);
  const magA = Math.sqrt(a.reduce((sum, ai) => sum + ai * ai, 0));
  const magB = Math.sqrt(b.reduce((sum, bi) => sum + bi * bi, 0));
  return magA && magB ? dot / (magA * magB) : 0;
}