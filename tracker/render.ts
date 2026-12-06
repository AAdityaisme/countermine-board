/**
 * Writes TRACKER.md from claims.json: what each authority has said since 2026-11-30 about which primitive, in its
 * own words. Run from the repo root: `node tracker/render.ts`.
 */

import { readFileSync, writeFileSync } from "node:fs";

export const PRIMITIVES = [
  "P-256", "X25519", "Ed25519", "P-384", "P-521", "elliptic curves (general)", "RSA", "finite-field DH",
  "ML-KEM", "ML-DSA", "SLH-DSA", "lattice cryptography", "unnamed",
] as const;

export type Primitive = (typeof PRIMITIVES)[number];

export interface Claim {
  date: string;
  who: string;
  kind: "government" | "browser" | "lab" | "vendor" | "expert";
  primitives: Primitive[];
  quote: string;
  deadline?: string;
  url: string;
  /** False when the quote was read from a third-party copy, not the source page. */
  verified: boolean;
}

const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");

const row = (c: Claim) =>
  `| ${c.date} | [${cell(c.who)}](${c.url})${c.verified ? "" : " (quoted from a third-party copy)"} | ${c.kind} | ` +
  `“${cell(c.quote)}” | ${c.deadline ?? ""} |`;

/** Renders one table per primitive, oldest claim first. */
export function render(claims: Claim[]): string {
  const sections = PRIMITIVES.flatMap((p) => {
    const rows = claims.filter((c) => c.primitives.includes(p)).sort((a, b) => a.date.localeCompare(b.date));
    if (!rows.length) return [];
    const heading = p === "unnamed" ? "Unnamed: statements that name no primitive" : p;
    return [[`## ${heading}`, "", "| date | who | kind | in their words | deadline |", "|---|---|---|---|---|", ...rows.map(row)].join("\n")];
  });
  return sections.join("\n\n") + "\n";
}

if (import.meta.main) {
  const claims: Claim[] = JSON.parse(readFileSync(new URL("./claims.json", import.meta.url), "utf8"));
  const unknown = claims.flatMap((c) => c.primitives).filter((p) => !PRIMITIVES.includes(p));
  if (unknown.length) throw new Error(`unknown primitives in claims.json: ${unknown.join(", ")}`);
  const header = readFileSync(new URL("./header.md", import.meta.url), "utf8");
  writeFileSync(new URL("./TRACKER.md", import.meta.url), header + "\n" + render(claims));
}
