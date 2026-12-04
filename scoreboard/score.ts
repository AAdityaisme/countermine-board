/**
 * Checks deployed parameter sets against the formalized theorems of Anthropic's paper 1
 * (anthropics/formal-math at 487d559, lattices/PaperDefs/P01/Cases.lean).
 * Each theorem bounds attack time from above by 2^(c · E) machine steps for a natural number c the statement does not
 * name; `exponent` is E. A bound above the claimed security says nothing about the set.
 */

import { log2Big, type ParameterSet } from "./params.ts";

export type CheckVerdict = "yes" | "no";
export type Verdict = "applies" | "does not apply";

export interface Check {
  name: string;
  verdict: CheckVerdict;
}

export interface Theorem {
  id: string;
  summary: string;
  lean: string;
  covers: (p: ParameterSet) => boolean;
  checks: (p: ParameterSet) => Check[];
  exponent: (p: ParameterSet) => number;
}

export interface Result {
  theorem: Theorem;
  checks: Check[];
  verdict: Verdict;
  /** E, only where every hypothesis holds. */
  exponent?: number;
}

const FORMAL_MATH = "https://github.com/anthropics/formal-math/blob/487d55985d80f85f6b749248c513ec43eae38336/lattices";
const CASES = `${FORMAL_MATH}/PaperDefs/P01/Cases.lean`;
export const SECRET_THRESHOLD = `${FORMAL_MATH}/proof/QL/Minimal/ModuleLWE.lean#L107`;

const yesNo = (holds: boolean): CheckVerdict => (holds ? "yes" : "no");

const isPowerOfTwo = (n: number) => Number.isInteger(n) && n > 0 && (BigInt(n) & (BigInt(n) - 1n)) === 0n;

const isPrime = (q: bigint) => {
  if (q < 2n) return false;
  for (let d = 2n; d * d <= q; d++) if (q % d === 0n) return false;
  return true;
};

/**
 * log₂ of the degree from which `ModuleLWETheorem`'s proof reaches rank d: the first term of `secretThreshold d`,
 * 2^(3·2d · 2·(⌊log₂ 3·2d⌋ + 7)). Its second term, `MLWE.fromN (d + d)`, is at most 5,040, far below.
 */
export const secretThresholdLog2 = (d: number) => 6 * d * 2 * (Math.floor(Math.log2(6 * d)) + 7);

/** Whether `factor · n ≤ q ≤ 2^n`, exactly when q is known and by logs otherwise. */
const inWindow = (p: ParameterSet, factor: number) =>
  p.q !== undefined
    ? BigInt(factor) * BigInt(p.n) <= p.q && (p.q - 1n).toString(2).length <= p.n
    : Math.log2(factor * p.n) <= p.log2q && p.log2q <= p.n;

const familyChecks = (degreeLog2: number, factor: number) => (p: ParameterSet): Check[] => [
  { name: `n ≥ 2^${degreeLog2}`, verdict: yesNo(p.n >= 2 ** degreeLog2 && isPowerOfTwo(p.n)) },
  { name: "q prime", verdict: yesNo(p.q !== undefined && isPrime(p.q)) },
  { name: `${factor}·n ≤ q ≤ 2^n`, verdict: yesNo(inWindow(p, factor)) },
];

export const theorems: Theorem[] = [
  {
    id: "ModuleLWETheorem",
    summary:
      "Search Module-LWE with a square matrix and coefficients bounded by `noise`, for powers of two n from a " +
      `threshold that grows with the rank ([secretThreshold](${SECRET_THRESHOLD}): 2^108 at rank 1, 2^240 at rank 2). ` +
      "The matrix is uniform; the theorem excludes a 2^(−n/(240·rank)) fraction of matrices.",
    lean: `${CASES}#L494`,
    covers: () => true,
    checks: (p) => [
      { name: "A square", verdict: yesNo(p.rows === p.columns) },
      { name: "n a power of two", verdict: yesNo(isPowerOfTwo(p.n)) },
      { name: "11·k·noise²·n ≤ q ≤ 2^n", verdict: yesNo(inWindow(p, 11 * p.rows * p.noise ** 2)) },
      {
        name: `n ≥ 2^${secretThresholdLog2(p.rows)}`,
        verdict: yesNo(Math.log2(p.n) >= secretThresholdLog2(p.rows)),
      },
    ],
    exponent: (p) => p.rows ** 8 * Math.log2(p.n) ** 2,
  },
  {
    id: "MLKEMLike.KeyRecoveryInFamiliesTheorem",
    summary:
      "Key recovery for the ML-KEM parameter sets carried to degrees n ≥ 2^29. The modulus must grow with n " +
      "(q ≥ 13·n), so the standard's q = 3329 = 13·256 + 1 is in the family only at n = 256, below the threshold.",
    lean: `${CASES}#L511`,
    covers: (p) => p.family === "ML-KEM",
    checks: familyChecks(29, 13),
    exponent: (p) => Math.log2(p.n) ** 2,
  },
  {
    id: "MLDSALike.KeyRecoveryInFamiliesTheorem",
    summary:
      "Recovery of s₁ for the ML-DSA parameter sets carried to degrees n ≥ 2^30. The modulus must grow with n " +
      "(q ≥ 32736·n), so the standard's q = 8380417 = 32736·256 + 1 is in the family only at n = 256.",
    lean: `${CASES}#L540`,
    covers: (p) => p.family === "ML-DSA",
    checks: familyChecks(30, 32736),
    exponent: (p) => Math.log2(p.n) ** 2,
  },
];

/** Evaluates every theorem that covers `p`. */
export function evaluate(p: ParameterSet): Result[] {
  return theorems
    .filter((t) => t.covers(p))
    .map((theorem): Result => {
      const checks = theorem.checks(p);
      return checks.every((c) => c.verdict === "yes")
        ? { theorem, checks, verdict: "applies", exponent: theorem.exponent(p) }
        : { theorem, checks, verdict: "does not apply" };
    });
}

const formatChecks = (checks: Check[]) =>
  checks
    .filter((c) => c.verdict === "no")
    .map((c) => c.name)
    .join("; ") || "all hold";

const claim = (p: ParameterSet) =>
  p.nistCategory !== undefined
    ? `NIST category ${p.nistCategory}`
    : `${p.claimedBits} bits${p.claimedBitsInferred ? " (inferred)" : ""}`;

const row = (p: ParameterSet, r: Result) =>
  [
    p.name,
    p.n.toLocaleString("en-US"),
    p.rows === p.columns ? `${p.rows}` : `${p.rows}×${p.columns}`,
    p.log2q.toFixed(1),
    p.noise.toLocaleString("en-US"),
    claim(p),
    r.verdict,
    formatChecks(r.checks),
    r.exponent?.toLocaleString("en-US") ?? "—",
  ].join(" | ");

/** Renders one markdown table per theorem, each with a row for every parameter set it covers. */
export function render(sets: ParameterSet[]): string {
  const sections = theorems.map((t) => {
    const rows = sets.flatMap((p) =>
      evaluate(p)
        .filter((r) => r.theorem === t)
        .map((r) => `| ${row(p, r)} |`),
    );
    return [
      `## [${t.id}](${t.lean})`,
      "",
      t.summary,
      "",
      "| Parameter set | n | rank | log₂ q | noise | claimed | verdict | hypotheses that fail | E |",
      "|---|---:|---:|---:|---:|---|---|---|---:|",
      ...rows,
    ].join("\n");
  });
  return sections.join("\n\n") + "\n";
}
