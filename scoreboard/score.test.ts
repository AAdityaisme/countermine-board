import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { C_FLOOR, evaluate, render, secretThresholdLog2, type BoardProof, type Entry } from "./score.ts";
import { parameterSets, type ParameterSet } from "./params.ts";
import { buildScoreboard } from "./build.ts";

const set = (name: string) => {
  const found = parameterSets.find((p) => p.name === name);
  assert.ok(found, `no parameter set named ${name}`);
  return found;
};

const result = (p: ParameterSet, theoremId: string) => {
  const found = evaluate(p).find((r) => r.theorem.id === theoremId);
  assert.ok(found, `${theoremId} does not cover ${p.name}`);
  return found;
};

const failing = (p: ParameterSet, theoremId: string) =>
  result(p, theoremId).checks.filter((c) => c.verdict === "no").map((c) => c.name);

const fhe = (overrides: Partial<ParameterSet>): ParameterSet => ({ ...set("SEAL v4.7.3 default n=4096"), ...overrides });

test("secretThreshold gives 2^108, 2^240, 2^396 and 2^528 for ranks 1 to 4", () => {
  assert.deepEqual([1, 2, 3, 4].map(secretThresholdLog2), [108, 240, 396, 528]);
});

test("SEAL's n = 4096 modulus is the product of its three default primes", () => {
  const p = set("SEAL v4.7.3 default n=4096");
  assert.equal(p.q, 649033470896967801447398927572993n);
  assert.equal(p.log2q.toFixed(3), "109.000");
  assert.equal(p.noise, 21);
});

const LARGE_ENOUGH = (rank: number) =>
  `n large enough (no bound stated; the proof's threshold is 2^${secretThresholdLog2(rank)})`;

test("every FHE set meets the square theorem's other hypotheses and fails only its large-n condition", () => {
  for (const p of parameterSets.filter((s) => s.family === "FHE")) {
    assert.deepEqual(failing(p, "ModuleLWETheorem"), [LARGE_ENOUGH(1)], p.name);
    assert.equal(result(p, "ModuleLWETheorem").exponent, undefined, p.name);
  }
});

test("the square theorem's statement names no threshold, so no check cites the proof's threshold as its hypothesis", () => {
  for (const p of parameterSets) {
    for (const c of result(p, "ModuleLWETheorem").checks) {
      assert.doesNotMatch(c.name, /^n ≥ 2\^\d+$/, `${p.name}: ${c.name}`);
    }
  }
  const section = render(parameterSets).split("\n## ")[0];
  assert.ok(section.startsWith("## [ModuleLWETheorem]"));
  assert.doesNotMatch(section, /n ≥ 2\^\d+/);
  assert.match(section, /names no bound on n/);
});

test("ML-KEM-512 fails the square theorem's modulus window and its large-n condition", () => {
  assert.deepEqual(failing(set("ML-KEM-512"), "ModuleLWETheorem"), ["11·k·noise²·n ≤ q ≤ 2^n", LARGE_ENOUGH(2)]);
});

test("ML-KEM-512 sits in the KEM family's modulus window only because n = 256 is below the family's threshold", () => {
  assert.deepEqual(failing(set("ML-KEM-512"), "MLKEMLike.KeyRecoveryInFamiliesTheorem"), ["n ≥ 2^29"]);
});

test("ML-DSA-65's 6×5 matrix is not square, so the square theorem does not cover it", () => {
  assert.ok(failing(set("ML-DSA-65"), "ModuleLWETheorem").includes("A square"));
});

test("ML-DSA keys publish only t's high bits, so the rounding error pushes the modulus below the square theorem's window", () => {
  assert.ok(failing(set("ML-DSA-44"), "ModuleLWETheorem").includes("11·k·noise²·n ≤ q ≤ 2^n"));
});

test("the power-of-two check holds above 2^32", () => {
  assert.ok(!failing(fhe({ n: 2 ** 33 }), "ModuleLWETheorem").includes("n a power of two"));
  assert.ok(failing(fhe({ n: 2 ** 32 + 1 }), "ModuleLWETheorem").includes("n a power of two"));
});

test("the window's upper end q ≤ 2^n is exact", () => {
  const window = "11·k·noise²·n ≤ q ≤ 2^n";
  assert.ok(!failing(fhe({ n: 64, q: 2n ** 64n }), "ModuleLWETheorem").includes(window));
  assert.ok(failing(fhe({ n: 64, q: 2n ** 64n + 1n }), "ModuleLWETheorem").includes(window));
});

test("without an exact modulus the window is checked by logs", () => {
  const p = fhe({ q: undefined, log2q: 109 });
  assert.ok(!failing(p, "ModuleLWETheorem").includes("11·k·noise²·n ≤ q ≤ 2^n"));
  assert.ok(failing({ ...p, log2q: 4097 }, "ModuleLWETheorem").includes("11·k·noise²·n ≤ q ≤ 2^n"));
});

test("a set past the threshold gets E, and only then", () => {
  const r = result(fhe({ n: 2 ** 108, q: undefined, log2q: 200 }), "ModuleLWETheorem");
  assert.equal(r.verdict, "applies");
  assert.equal(r.exponent, 108 ** 2);
});

const LEMMA = "secretFinder_solves_of_room";

test("SEAL 4096 and up and Lattigo meet the lemma's hypotheses, with a bound floor above their claimed bits", () => {
  for (const p of parameterSets.filter((s) => s.family === "FHE" && s.n >= 4096)) {
    const r = result(p, LEMMA);
    assert.equal(r.verdict, "hypotheses met; bound above claim", p.name);
    assert.equal(r.exponent, Math.log2(p.n) ** 2, p.name);
    assert.ok(C_FLOOR * (r.exponent ?? 0) > (p.claimedBits ?? Infinity), p.name);
  }
});

test("SEAL 2048 fails only the lemma's degree bound n ≥ 3600", () => {
  assert.deepEqual(failing(set("SEAL v4.7.3 default n=2048"), LEMMA), ["n ≥ 3600"]);
});

test("SEAL 1024 fails the lemma's degree bound and its 27-bit modulus is below (7a+20)^6", () => {
  assert.deepEqual(failing(set("SEAL v4.7.3 default n=1024"), LEMMA), ["n ≥ 3600", "(7a+20)^(6k) ≤ q"]);
});

test("every ML-KEM and ML-DSA-44 set fails the lemma's room window", () => {
  for (const p of parameterSets.filter((s) => s.family === "ML-KEM" || s.name === "ML-DSA-44")) {
    assert.ok(failing(p, LEMMA).includes("10·k·noise²·n < q ≤ 2^n"), p.name);
  }
});

test("the lemma's room window is strict on the left", () => {
  const room = "10·k·noise²·n < q ≤ 2^n";
  const p = fhe({ n: 4096, noise: 1, q: 40960n });
  assert.ok(failing(p, LEMMA).includes(room));
  assert.ok(!failing({ ...p, q: 40961n }, LEMMA).includes(room));
});

test("the lemma's degree bound follows the rank", () => {
  assert.ok(failing(fhe({ rows: 2, columns: 2, n: 3637 }), LEMMA).includes("n ≥ 3638"));
  assert.ok(!failing(fhe({ rows: 2, columns: 2, n: 4096 }), LEMMA).includes("n ≥ 3638"));
});

test("the rendered board lists every parameter set under every theorem that covers it, with a time bound only where one is proved", () => {
  const board = render(parameterSets);
  for (const p of parameterSets) {
    const rows = board.split("\n").filter((line) => line.startsWith(`| ${p.name} |`));
    assert.equal(rows.length, evaluate(p).length, p.name);
    const bounded = rows.filter((line) => !line.endsWith("| — |"));
    assert.deepEqual(
      bounded.map((line) => line.split(" | ").at(-1)),
      evaluate(p).flatMap((r) =>
        r.exponent === undefined
          ? []
          : [r.theorem.kind === "lemma" ? `≥ 2^${(C_FLOOR * r.exponent).toLocaleString("en-US")} |` : `2^(c·${r.exponent}) |`],
      ),
      p.name,
    );
  }
});

test("the Lean column links a lean proof, says by type, and shows a dash without an entry", () => {
  const p = set("ML-KEM-512");
  const entry = (proof: BoardProof): Entry[] => [{ set: p.name, theorem: "ModuleLWETheorem", proof }];
  const line = (board: Entry[]) =>
    render([p], board).split("\n").find((l) => l.startsWith(`| ${p.name} |`) && l.includes("11·k·noise²·n"))!;
  assert.ok(line(entry({ kind: "lean", name: "Verdicts.Board.x", line: 42 })).includes("| ✓ [Verdicts.Board.x](../verdicts/Verdicts/Board.lean#L42) |"));
  assert.ok(line(entry({ kind: "by type" })).includes("| by type |"));
  assert.ok(line([]).includes("| does not apply | — |"));
});

test("the committed SCOREBOARD.md is what scoreboard/build.ts writes", () => {
  const committed = readFileSync(new URL("./SCOREBOARD.md", import.meta.url), "utf8");
  assert.equal(buildScoreboard(), committed);
});
