import { test } from "node:test";
import assert from "node:assert/strict";
import { p256CaKeys, type Link } from "./chrome-p256.ts";

const gmail: Link[] = [
  { subject: "gmail.com", issuer: "WE2", ca: false, curve: "P-256" },
  { subject: "WE2", issuer: "GTS Root R4", ca: true, curve: "P-256" },
  { subject: "GTS Root R4", issuer: "GlobalSign Root CA", ca: true, curve: "P-384" },
];

test("a P-256 intermediate is flagged and the P-256 leaf is not", () => {
  assert.deepEqual(p256CaKeys(gmail), ["WE2"]);
});

test("an RSA chain has no P-256 CA key", () => {
  assert.deepEqual(
    p256CaKeys([
      { subject: "example.com", issuer: "R11", ca: false, curve: "P-256" },
      { subject: "R11", issuer: "ISRG Root X1", ca: true },
    ]),
    [],
  );
});
