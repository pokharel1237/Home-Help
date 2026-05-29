// src/lib/markovMatrix.ts

export type TransitionMatrix = Record<string, Record<string, number>>;

/**
 * Build a Markov transition matrix from a list of user category sequences.
 * Each user history is a sequence of category strings.
 */
export function buildTransitionMatrix(histories: string[][]): TransitionMatrix {
  const matrix: TransitionMatrix = {};

  for (const sequence of histories) {
    for (let i = 0; i < sequence.length - 1; i++) {
      const from = sequence[i];
      const to = sequence[i + 1];

      if (!matrix[from]) matrix[from] = {};
      matrix[from][to] = (matrix[from][to] || 0) + 1;
    }
  }

  // Normalize to get probabilities
  for (const from in matrix) {
    const total = Object.values(matrix[from]).reduce((sum, count) => sum + count, 0);
    for (const to in matrix[from]) {
      matrix[from][to] = matrix[from][to] / total;
    }
  }

  return matrix;
}


export function recommendFromMarkov(
  topCategories: string[],
  transitionMatrix: TransitionMatrix | null
): string | null {
  const scores: Record<string, number> = {};

  for (const from of topCategories) {
    const transitions = transitionMatrix?.[from];
    if (!transitions) continue;

    for (const [to, prob] of Object.entries(transitions)) {
      scores[to] = (scores[to] || 0) + prob;
    }
  }

  const sorted = Object.entries(scores)
    .sort(([, a], [, b]) => b - a)
    .map(([cat]) => cat);

  return sorted.find((cat) => !topCategories.includes(cat)) || null;
}