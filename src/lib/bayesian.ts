export function calculateBayesianAverage(
  ratingCount: number,
  averageRating: number,
  globalAverage: number,
  minThreshold: number = 5
): number {
  const v = ratingCount;
  const R = averageRating;
  const C = globalAverage;
  const m = minThreshold;

  return (v / (v + m)) * R + (m / (v + m)) * C;
}