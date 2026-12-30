/**
 * Checks deployed parameter sets against the formalized theorems of Anthropic's paper 1
 * (anthropics/formal-math at 487d559, lattices/PaperDefs/P01/Cases.lean).
 * Each theorem bounds attack time from above by 2^(c · E) machine steps for a natural number c the statement does not
 * name; `exponent` is E. A bound above the claimed security says nothing about the set.
 */

import type { ParameterSet } from "./params.ts";

type CheckVerdict = "yes" | "no";
export type Verdict = "applies" | "hypotheses met; bound above claim" | "does not apply";

/** Proved in Lean: `Verdicts.secretFinderExponent_ge : 1417392 ≤ secretFinderExponent`. Board.lean restates it. */
export const C_FLOOR = 1_417_392;

/** How the Lean build backs one board verdict. A `note` says what the theorem proves when it backs only part of the reason. */
export type BoardProof = { kind: "lean"; name: string; line: number; note?: string } | { kind: "by type" };

/** One row of verdicts/board.json: the Lean theorem that checks one (parameter set, theorem) verdict. */
export interface Entry {
  set: string;
  theorem: string;
  proof: BoardProof;
}

export interface Check {
  name: string;
  verdict: CheckVerdict;
}

export interface Theorem {
  id: string;
  /** A "lemma" is a result under a theorem's statement, not a theorem of the paper. */
  kind: "theorem" | "lemma";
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
  lean?: BoardProof;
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

/** Degree from which `secretFinder_solves_of_room` holds, by rank: Lean `MLWE.fromN (d+d) (MLWE.etaOf (5^d) (d+d))`. */
export const FROM_N: Record<number, number> = { 1: 3600, 2: 3638, 3: 3591, 4: 5040, 5: 7200, 6: 9360, 7: 11760, 8: 14400 };

const BELOW_THRESHOLD = "../verdicts/Verdicts/BelowThreshold.lean";

/** Whether `factor · n ≤ q ≤ 2^n` (`<` on the left when `strict`), exactly when q is known and by logs otherwise. */
const inWindow = (p: ParameterSet, factor: number, strict = false) =>
  p.q !== undefined
    ? (strict ? BigInt(factor) * BigInt(p.n) < p.q : BigInt(factor) * BigInt(p.n) <= p.q) &&
      (p.q - 1n).toString(2).length <= p.n
    : (strict ? Math.log2(factor * p.n) < p.log2q : Math.log2(factor * p.n) <= p.log2q) && p.log2q <= p.n;

const lowHolds = (p: ParameterSet) => {
  const a = Math.floor(Math.log2(p.n));
  return p.q !== undefined
    ? BigInt(7 * a + 20) ** BigInt(6 * p.rows) <= p.q
    : 6 * p.rows * Math.log2(7 * a + 20) <= p.log2q;
};

const familyChecks = (degreeLog2: number, factor: number) => (p: ParameterSet): Check[] => [
  { name: `n ≥ 2^${degreeLog2}`, verdict: yesNo(p.n >= 2 ** degreeLog2 && isPowerOfTwo(p.n)) },
  { name: "q prime", verdict: yesNo(p.q !== undefined && isPrime(p.q)) },
  { name: `${factor}·n ≤ q ≤ 2^n`, verdict: yesNo(inWindow(p, factor)) },
];

export const theorems: Theorem[] = [
  {
    id: "ModuleLWETheorem",
    kind: "theorem",
    summary:
      "Search Module-LWE with a square matrix and coefficients bounded by `noise`, for all large enough powers of two n. " +
      "The statement names no bound on n, so on its own it reaches no fixed parameter set. Anthropic's proof does name " +
      `one, [secretThreshold](${SECRET_THRESHOLD}): 2^108 at rank 1, 2^240 at rank 2. Every set here is far below it. ` +
      "The matrix is uniform; the theorem excludes a 2^(−n/(240·rank)) fraction of matrices.",
    lean: `${CASES}#L494`,
    covers: () => true,
    checks: (p) => [
      { name: "A square", verdict: yesNo(p.rows === p.columns) },
      { name: "n a power of two", verdict: yesNo(isPowerOfTwo(p.n)) },
      { name: "11·k·noise²·n ≤ q ≤ 2^n", verdict: yesNo(inWindow(p, 11 * p.rows * p.noise ** 2)) },
      {
        name: `n large enough (no bound stated; the proof's threshold is 2^${secretThresholdLog2(p.rows)})`,
        verdict: yesNo(Math.log2(p.n) >= secretThresholdLog2(p.rows)),
      },
    ],
    exponent: (p) => p.rows ** 8 * Math.log2(p.n) ** 2,
  },
  {
    id: "secretFinder_solves_of_room",
    kind: "lemma",
    summary:
      "The named program `secretFinder` from Anthropic's proof, under the hypotheses of the lemma beneath " +
      "ModuleLWETheorem. It needs n ≥ 3600 at rank 1, far below the proof's threshold 2^108. " +
      "Its time bound is 2^(c·E) for this program's own c, " +
      "and c ≥ 1,417,392 is proved in Lean (Verdicts.secretFinderExponent_ge), so the table shows the bound's floor, " +
      "2^(1,417,392·E), far above every claimed security. Meeting the hypotheses is not an attack. " +
      "The fraction is over uniformly random A; SEAL and Lattigo expand A from a seed.",
    lean: BELOW_THRESHOLD,
    covers: () => true,
    checks: (p) => [
      { name: "A square", verdict: yesNo(p.rows === p.columns) },
      { name: "n a power of two", verdict: yesNo(isPowerOfTwo(p.n)) },
      { name: `n ≥ ${FROM_N[p.rows]}`, verdict: yesNo(p.n >= FROM_N[p.rows]) },
      { name: "(7a+20)^(6k) ≤ q", verdict: yesNo(lowHolds(p)) },
      { name: "10·k·noise²·n < q ≤ 2^n", verdict: yesNo(inWindow(p, 10 * p.rows * p.noise ** 2, true)) },
    ],
    exponent: (p) => p.rows ** 8 * Math.log2(p.n) ** 2,
  },
  {
    id: "MLKEMLike.KeyRecoveryInFamiliesTheorem",
    kind: "theorem",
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
    kind: "theorem",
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
        ? {
            theorem,
            checks,
            verdict: theorem.kind === "lemma" ? "hypotheses met; bound above claim" : "applies",
            exponent: theorem.exponent(p),
          }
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

const formatLean = (proof?: BoardProof) =>
  proof === undefined
    ? "—"
    : proof.kind === "by type"
      ? "by type"
      : `✓ [${proof.name}](../verdicts/Verdicts/Board.lean#L${proof.line})${proof.note ? `: ${proof.note}` : ""}`;

const row = (p: ParameterSet, r: Result) =>
  [
    p.name,
    p.n.toLocaleString("en-US"),
    p.rows === p.columns ? `${p.rows}` : `${p.rows}×${p.columns}`,
    p.log2q.toFixed(1),
    p.noise.toLocaleString("en-US"),
    claim(p),
    r.verdict,
    formatLean(r.lean),
    formatChecks(r.checks),
    r.exponent === undefined
      ? "—"
      : r.theorem.kind === "lemma"
        ? `≥ 2^${(C_FLOOR * r.exponent).toLocaleString("en-US")}`
        : `2^(c·${r.exponent})`,
  ].join(" | ");

/** Renders one markdown table per theorem, each with a row for every parameter set it covers, linked to its `board` entry. */
export function render(sets: ParameterSet[], board: Entry[] = []): string {
  const sections = theorems.map((t) => {
    const rows = sets.flatMap((p) =>
      evaluate(p)
        .filter((r) => r.theorem === t)
        .map((r) => ({ ...r, lean: board.find((e) => e.set === p.name && e.theorem === t.id)?.proof }))
        .map((r) => `| ${row(p, r)} |`),
    );
    return [
      `## [${t.id}](${t.lean})`,
      "",
      t.summary,
      "",
      "| Parameter set | n | rank | log₂ q | noise | claimed | verdict | Lean | hypotheses that fail | time bound |",
      "|---|---:|---:|---:|---:|---|---|---|---|---:|",
      ...rows,
    ].join("\n");
  });
  return sections.join("\n\n") + "\n";
}
