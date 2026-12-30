/** Writes SCOREBOARD.md from params.ts. Run from the repo root: `node scoreboard/build.ts`. */

import { readFileSync, writeFileSync } from "node:fs";
import { parameterSets } from "./params.ts";
import { render, type Entry } from "./score.ts";

const REPO = "https://github.com/anthropics/formal-math/blob/487d55985d80f85f6b749248c513ec43eae38336/lattices";

const key = `# Angainor scoreboard

Which deployed lattice parameter sets meet every hypothesis of the theorems Anthropic formalized on 2026-11-30
([anthropics/formal-math](${REPO}/README.md) at 487d559, paper 1).

Each theorem says that one quantum program recovers the secret within 2^(c·E) steps of the machine in
[\`CryptoDefs/\`](${REPO}/CryptoDefs), for a natural number c ≥ 1 that the statement does not name. That is an
upper bound on the attack's time: where it lies above a set's claimed security, it says nothing about that set.

- **applies**: every hypothesis holds, and the table gives E. Whether 2^(c·E) falls below the claimed security
  depends on c, which the statement does not name. For the program Anthropic's proof builds, c ≥ 1,417,392 is
  proved in Lean (\`Verdicts.secretFinderExponent_ge\`); another program could have a smaller c.
- **hypotheses met; bound above claim**: all of the lemma's hypotheses hold, and its time bound is far above the claimed security, so
  this is not an attack on the set. The lemma is about one named program, so c is that program's constant, proved
  c ≥ 1,417,392, and the table shows the bound's floor 2^(1,417,392·E).
- **does not apply**: a hypothesis fails, listed in the table, so the theorem says nothing about this set.
- **Lean**: the theorem that \`lake build\` checks for that verdict, in
  [\`Board.lean\`](../verdicts/Verdicts/Board.lean); "by type" means the statement's own type excludes the set (a non-square matrix).
  Text after a link says what that theorem proves when it backs only part of the reason.
- **claimed**: FIPS 203 and 204 rate ML-KEM and ML-DSA in NIST security categories; FHE libraries claim bits.

Every parameter links to its source at a pinned version (SEAL v4.7.3, Lattigo v6.2.0, FIPS 203 and 204).
The Lattigo row is an example set the library ships, not a default.

Not checked yet: \`ModuleSISTheorem\`, \`ModuleLWEGeneral.AllRanksTheorem\` (Theorem 9.1), Theorem C and
\`MessageRecoveryInFamiliesTheorem\`.

Regenerate with \`node scoreboard/build.ts\`; test with \`node --test "scoreboard/*.test.ts"\`.

`;

/** Builds the markdown contents of SCOREBOARD.md from params.ts and verdicts/board.json. */
export function buildScoreboard(): string {
  const { entries }: { entries: Entry[] } = JSON.parse(
    readFileSync(new URL("../verdicts/board.json", import.meta.url), "utf8"),
  );
  return key + render(parameterSets, entries);
}

if (import.meta.main) {
  writeFileSync(new URL("./SCOREBOARD.md", import.meta.url), buildScoreboard());
}
