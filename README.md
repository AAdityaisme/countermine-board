# Countermine board

Countermine checks new attacks on cryptography against the parameter sets people actually deploy.

**[The board →](scoreboard/SCOREBOARD.md)**

The first results it covers are the lattice theorems Anthropic formalized in Lean on 2026-11-30
([anthropics/formal-math](https://github.com/anthropics/formal-math/tree/487d55985d80f85f6b749248c513ec43eae38336/lattices)).
For each theorem and each parameter set, the board checks every hypothesis against the theorem's Lean statement. It
lists the ones that fail, and gives the exponent E where all of them hold. Today it covers 13 sets: ML-KEM (FIPS 203),
ML-DSA (FIPS 204), Microsoft SEAL's defaults and a Lattigo example set. None of them meets every hypothesis of any
theorem checked so far.

Every parameter links to its primary source at a pinned version. If a row is wrong, open an issue with the source.

## Run it

Node 22.22 or later runs the TypeScript directly, with no dependencies.

```sh
node --test "scoreboard/*.test.ts"   # tests
node scoreboard/build.ts             # regenerates scoreboard/SCOREBOARD.md
```

- `scoreboard/params.ts`: the parameter sets and their sources
- `scoreboard/score.ts`: the theorems' hypotheses and the checks
- `scoreboard/build.ts`: writes the board
