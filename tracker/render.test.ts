import { test } from "node:test";
import assert from "node:assert/strict";
import { render, type Claim } from "./render.ts";

const chrome: Claim = {
  date: "2026-12-03",
  who: "Chrome",
  kind: "browser",
  primitives: ["P-256"],
  quote: "As of March 15, 2027, Chrome intends to stop trusting Certification Authority (CA) keys using ECDSA P-256 (secp256r1).",
  deadline: "2027-03-15",
  url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/",
  verified: true,
};

const labs: Claim = {
  date: "2026-12-05",
  who: "OpenAI and Anthropic",
  kind: "lab",
  primitives: ["ML-KEM", "unnamed"],
  quote: "These findings do not affect NIST's post-quantum standards",
  url: "https://openai.com/index/joint-statement-recent-advances-cryptography",
  verified: false,
};

test("a claim naming two primitives appears under both, each with its source link", () => {
  const board = render([chrome, labs]);
  for (const heading of ["## P-256", "## ML-KEM", "## Unnamed"]) assert.ok(board.includes(heading), heading);
  assert.equal(board.split("[OpenAI and Anthropic](https://openai.com/").length - 1, 2);
});

test("deadlines are listed with the claim that sets them, and third-party copies are marked", () => {
  const board = render([chrome, labs]);
  assert.ok(board.includes("2027-03-15"));
  assert.ok(board.includes("OpenAI and Anthropic](https://openai.com/index/joint-statement-recent-advances-cryptography) (quoted from a third-party copy)"));
});

test("a quote's pipe characters cannot break the table", () => {
  assert.ok(render([{ ...chrome, quote: "a | b" }]).includes("a \\| b"));
});
