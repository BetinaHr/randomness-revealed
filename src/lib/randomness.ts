export const FAIR_DIE_WEIGHTS = [1, 1, 1, 1, 1, 1] as const;
export const RIGGED_DIE_WEIGHTS = [1, 1, 1, 1.2, 1.8, 4] as const;

export type RandomUnit = () => number;

export function secureRandomUnit(): number {
  const values = new Uint32Array(1);
  crypto.getRandomValues(values);
  return (values[0] ?? 0) / 0x1_0000_0000;
}

export function randomIndex(
  weights: readonly number[],
  random: RandomUnit = secureRandomUnit,
): number {
  if (weights.length === 0 || weights.some((weight) => !Number.isFinite(weight) || weight < 0)) {
    throw new Error("Weights must be a non-empty list of finite, non-negative numbers.");
  }

  const total = weights.reduce((sum, weight) => sum + weight, 0);
  if (total <= 0) throw new Error("At least one weight must be greater than zero.");

  const target = random() * total;
  let cumulative = 0;
  for (let index = 0; index < weights.length; index += 1) {
    cumulative += weights[index] ?? 0;
    if (target < cumulative) return index;
  }
  return weights.length - 1;
}

export function rollDie(weights: readonly number[], random?: RandomUnit): number {
  return randomIndex(weights, random) + 1;
}

export interface ChiSquareResult {
  statistic: number;
  pValue: number | null;
  degreesOfFreedom: number;
  sampleSize: number;
  expected: number[];
}

export function chiSquareGoodnessOfFit(
  observed: readonly number[],
  probabilities: readonly number[],
): ChiSquareResult {
  if (observed.length !== probabilities.length || observed.length < 2) {
    throw new Error("Observed counts and probabilities must have the same length of at least two.");
  }
  if (observed.some((count) => count < 0) || probabilities.some((probability) => probability < 0)) {
    throw new Error("Counts and probabilities cannot be negative.");
  }

  const sampleSize = observed.reduce((sum, count) => sum + count, 0);
  const probabilityTotal = probabilities.reduce((sum, probability) => sum + probability, 0);
  const expected = probabilities.map(
    (probability) => (sampleSize * probability) / probabilityTotal,
  );
  const statistic = observed.reduce((sum, count, index) => {
    const expectedCount = expected[index] ?? 0;
    if (expectedCount === 0) return count === 0 ? sum : Number.POSITIVE_INFINITY;
    return sum + (count - expectedCount) ** 2 / expectedCount;
  }, 0);

  return {
    statistic,
    pValue: sampleSize === 0 ? null : gammaQ((observed.length - 1) / 2, statistic / 2),
    degreesOfFreedom: observed.length - 1,
    sampleSize,
    expected,
  };
}

export function formatPValue(pValue: number | null): string {
  if (pValue === null) return "—";
  if (pValue < 0.0001) return "< 0.0001";
  return pValue.toFixed(4);
}

export function drawWithoutReplacement(
  names: readonly string[],
  random: RandomUnit = secureRandomUnit,
): { name: string; remaining: string[] } {
  if (names.length === 0) throw new Error("Add at least one name before drawing.");
  const index = randomIndex(
    names.map(() => 1),
    random,
  );
  return {
    name: names[index] ?? "",
    remaining: names.filter((_, nameIndex) => nameIndex !== index),
  };
}

function logGamma(value: number): number {
  const coefficients = [
    676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
    12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  if (value < 0.5)
    return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * value)) - logGamma(1 - value);
  let series = 0.99999999999980993;
  const shifted = value - 1;
  for (let index = 0; index < coefficients.length; index += 1) {
    series += (coefficients[index] ?? 0) / (shifted + index + 1);
  }
  const t = shifted + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (shifted + 0.5) * Math.log(t) - t + Math.log(series);
}

function gammaQ(a: number, x: number): number {
  if (x <= 0) return 1;
  if (!Number.isFinite(x)) return 0;

  if (x < a + 1) {
    let term = 1 / a;
    let sum = term;
    for (let n = 1; n <= 200; n += 1) {
      term *= x / (a + n);
      sum += term;
      if (Math.abs(term) < Math.abs(sum) * 1e-14) break;
    }
    return Math.max(0, Math.min(1, 1 - sum * Math.exp(-x + a * Math.log(x) - logGamma(a))));
  }

  let b = x + 1 - a;
  let c = 1 / Number.MIN_VALUE;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i <= 200; i += 1) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < Number.MIN_VALUE) d = Number.MIN_VALUE;
    c = b + an / c;
    if (Math.abs(c) < Number.MIN_VALUE) c = Number.MIN_VALUE;
    d = 1 / d;
    const delta = d * c;
    h *= delta;
    if (Math.abs(delta - 1) < 1e-14) break;
  }
  return Math.max(0, Math.min(1, Math.exp(-x + a * Math.log(x) - logGamma(a)) * h));
}
