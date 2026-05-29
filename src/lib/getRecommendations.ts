import { getTopCategories } from "./cosineSimilarity";
import { recommendFromMarkov } from "./markovMatrix";

export  function getRecommendedCategory(
  userHistory: string[],
  allUserHistories: string[][],
  transitionMatrix: Record<string, Record<string, number>>
): string | null {
  const topCategories = getTopCategories(userHistory, allUserHistories);
  return recommendFromMarkov(topCategories, transitionMatrix);
}