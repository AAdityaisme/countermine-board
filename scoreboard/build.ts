/** Writes SCOREBOARD.md from params.ts. Run from the repo root: `node scoreboard/build.ts`. */

import { writeFileSync } from "node:fs";
import { parameterSets } from "./params.ts";
import { render } from "./score.ts";

const REPO = "https://github.com/anthropics/formal-math/blob/487d55985d80f85f6b749248c513ec43eae38336/lattices";

const key = `# Countermine scoreboard

Which deployed lattice parameter sets meet every hypothesis of the theorems Anthropic formalized on 2026-11-30
([anthropics/formal-math](${REPO}/README.md) at 487d559, paper 1).

Each theorem says that one quantum program recovers the secret within 2^(c·E) steps of the machine in
[\`CryptoDefs/\`](${REPO}/CryptoDefs), for a natural number c ≥ 1 that the statement does not name. That is an
upper bound on the attack's time: where it lies above a set's claimed security, it says nothing about that set.

- **applies**: every hypothesis holds, and the table gives E. Whether 2^(c·E) falls below the claimed security
  depends on c. Two independent reads of the proof put c at 1,417,392 or more; nobody has evaluated it yet.
- **does not apply**: a hypothesis fails, listed in the table, so the theorem says nothing about this set.
- **claimed**: FIPS 203 and 204 rate ML-KEM and ML-DSA in NIST security categories; FHE libraries claim bits.

Every parameter links to its source at a pinned version (SEAL v4.7.3, Lattigo v6.2.0, FIPS 203 and 204).
The Lattigo row is an example set the library ships, not a default.

Not checked yet: \`ModuleSISTheorem\`, \`ModuleLWEGeneral.AllRanksTheorem\` (Theorem 9.1), Theorem C and
\`MessageRecoveryInFamiliesTheorem\`.

Regenerate with \`node scoreboard/build.ts\`; test with \`node --test "scoreboard/*.test.ts"\`.

`;

writeFileSync(new URL("./SCOREBOARD.md", import.meta.url), key + render(parameterSets));
