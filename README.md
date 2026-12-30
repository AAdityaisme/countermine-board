# Countermine

Countermine checks new attacks on cryptography against the cryptography people actually deploy.

## [Who said what about which cryptography →](tracker/TRACKER.md)

On 2026-12-02 the NSA, CISA and ONCD said that "American SI companies have disclosed discoveries that impact the
security of some cryptography currently in use". No authority has said which primitive. The tracker collects what
governments, browsers, the labs, vendors and named experts have said about each primitive since then (P-256, X25519,
Ed25519, RSA, ML-KEM and the rest). Every entry is a quote, with a date and a link to its source.

## Chrome's P-256 rule

Chrome intends to stop trusting ECDSA P-256 CA keys on 2027-03-15. To check which of your domains serve a chain
with one:

```sh
node check/chrome-p256.ts example.com other.org   # or: --file domains.txt
```

It inspects the chain your machine's OpenSSL builds. Chrome builds its own path, so confirm a flagged domain in Chrome.

## [Lattice scoreboard →](scoreboard/SCOREBOARD.md)

This checks Anthropic's Lean-verified lattice theorems of 2026-11-30 against 13 deployed parameter sets: ML-KEM,
ML-DSA, Microsoft SEAL's defaults and a Lattigo example. None of them meets every hypothesis of any theorem checked so
far.

## Run it

Node 22.22 or later runs the TypeScript directly, with no dependencies.

```sh
node --test "tracker/*.test.ts" "check/*.test.ts" "scoreboard/*.test.ts"
node tracker/render.ts       # regenerates tracker/TRACKER.md from tracker/claims.json
node scoreboard/build.ts     # regenerates scoreboard/SCOREBOARD.md
```

If a quote or a parameter is wrong, open an issue with the source.

## License

Apache License 2.0 ([LICENSE](LICENSE)), copyright 2026 Aadi Sharma. `verdicts/Verdicts/BelowThreshold.lean` holds lemmas
copied from [anthropics/formal-math](https://github.com/anthropics/formal-math), under the same license; its license and
notice are beside it. The quotes in the tracker belong to the people and organizations they name.
