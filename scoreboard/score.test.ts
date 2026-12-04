import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluate, render, secretThresholdLog2 } from "./score.ts";
import { parameterSets, type ParameterSet } from "./params.ts";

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

test("every FHE set meets the square theorem's other hypotheses and fails only its degree threshold", () => {
  for (const p of parameterSets.filter((s) => s.family === "FHE")) {
    assert.deepEqual(failing(p, "ModuleLWETheorem"), ["n ≥ 2^108"], p.name);
    assert.equal(result(p, "ModuleLWETheorem").exponent, undefined, p.name);
  }
});

test("ML-KEM-512 fails the square theorem's modulus window and its rank-2 threshold", () => {
  assert.deepEqual(failing(set("ML-KEM-512"), "ModuleLWETheorem"), ["11·k·noise²·n ≤ q ≤ 2^n", "n ≥ 2^240"]);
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

test("the rendered board lists every parameter set under every theorem that covers it, with no E where none applies", () => {
  const board = render(parameterSets);
  for (const p of parameterSets) {
    const rows = board.split("\n").filter((line) => line.startsWith(`| ${p.name} |`));
    assert.equal(rows.length, evaluate(p).length, p.name);
    for (const line of rows) assert.ok(line.endsWith("| — |"), line);
  }
});
