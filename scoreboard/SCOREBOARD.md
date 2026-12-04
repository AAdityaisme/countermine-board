# Countermine scoreboard

Which deployed lattice parameter sets meet every hypothesis of the theorems Anthropic formalized on 2026-11-30
([anthropics/formal-math](https://github.com/anthropics/formal-math/blob/487d55985d80f85f6b749248c513ec43eae38336/lattices/README.md) at 487d559, paper 1).

Each theorem says that one quantum program recovers the secret within 2^(c·E) steps of the machine in
[`CryptoDefs/`](https://github.com/anthropics/formal-math/blob/487d55985d80f85f6b749248c513ec43eae38336/lattices/CryptoDefs), for a natural number c ≥ 1 that the statement does not name. That is an
upper bound on the attack's time: where it lies above a set's claimed security, it says nothing about that set.

- **applies**: every hypothesis holds, and the table gives E. Whether 2^(c·E) falls below the claimed security
  depends on c. Two independent reads of the proof put c at 1,417,392 or more; nobody has evaluated it yet.
- **does not apply**: a hypothesis fails, listed in the table, so the theorem says nothing about this set.
- **claimed**: FIPS 203 and 204 rate ML-KEM and ML-DSA in NIST security categories; FHE libraries claim bits.

Every parameter links to its source at a pinned version (SEAL v4.7.3, Lattigo v6.2.0, FIPS 203 and 204).
The Lattigo row is an example set the library ships, not a default.

Not checked yet: `ModuleSISTheorem`, `ModuleLWEGeneral.AllRanksTheorem` (Theorem 9.1), Theorem C and
`MessageRecoveryInFamiliesTheorem`.

Regenerate with `node scoreboard/build.ts`; test with `node --test "scoreboard/*.test.ts"`.

## [ModuleLWETheorem](https://github.com/anthropics/formal-math/blob/487d55985d80f85f6b749248c513ec43eae38336/lattices/PaperDefs/P01/Cases.lean#L494)

Search Module-LWE with a square matrix and coefficients bounded by `noise`, for powers of two n from a threshold that grows with the rank ([secretThreshold](https://github.com/anthropics/formal-math/blob/487d55985d80f85f6b749248c513ec43eae38336/lattices/proof/QL/Minimal/ModuleLWE.lean#L107): 2^108 at rank 1, 2^240 at rank 2). The matrix is uniform; the theorem excludes a 2^(−n/(240·rank)) fraction of matrices.

| Parameter set | n | rank | log₂ q | noise | claimed | verdict | hypotheses that fail | E |
|---|---:|---:|---:|---:|---|---|---|---:|
| ML-KEM-512 | 256 | 2 | 11.7 | 3 | NIST category 1 | does not apply | 11·k·noise²·n ≤ q ≤ 2^n; n ≥ 2^240 | — |
| ML-KEM-768 | 256 | 3 | 11.7 | 2 | NIST category 3 | does not apply | 11·k·noise²·n ≤ q ≤ 2^n; n ≥ 2^396 | — |
| ML-KEM-1024 | 256 | 4 | 11.7 | 2 | NIST category 5 | does not apply | 11·k·noise²·n ≤ q ≤ 2^n; n ≥ 2^528 | — |
| ML-DSA-44 | 256 | 4 | 23.0 | 4,098 | NIST category 2 | does not apply | 11·k·noise²·n ≤ q ≤ 2^n; n ≥ 2^528 | — |
| ML-DSA-65 | 256 | 6×5 | 23.0 | 4,100 | NIST category 3 | does not apply | A square; 11·k·noise²·n ≤ q ≤ 2^n; n ≥ 2^864 | — |
| ML-DSA-87 | 256 | 8×7 | 23.0 | 4,098 | NIST category 5 | does not apply | A square; 11·k·noise²·n ≤ q ≤ 2^n; n ≥ 2^1152 | — |
| SEAL v4.7.3 default n=1024 | 1,024 | 1 | 27.0 | 21 | 128 bits | does not apply | n ≥ 2^108 | — |
| SEAL v4.7.3 default n=2048 | 2,048 | 1 | 54.0 | 21 | 128 bits | does not apply | n ≥ 2^108 | — |
| SEAL v4.7.3 default n=4096 | 4,096 | 1 | 109.0 | 21 | 128 bits | does not apply | n ≥ 2^108 | — |
| SEAL v4.7.3 default n=8192 | 8,192 | 1 | 218.0 | 21 | 128 bits | does not apply | n ≥ 2^108 | — |
| SEAL v4.7.3 default n=16384 | 16,384 | 1 | 438.0 | 21 | 128 bits | does not apply | n ≥ 2^108 | — |
| SEAL v4.7.3 default n=32768 | 32,768 | 1 | 881.0 | 21 | 128 bits | does not apply | n ≥ 2^108 | — |
| Lattigo v6.2.0 example CKKS PN16QP1761 | 65,536 | 1 | 1761.0 | 19 | 128 bits (inferred) | does not apply | n ≥ 2^108 | — |

## [MLKEMLike.KeyRecoveryInFamiliesTheorem](https://github.com/anthropics/formal-math/blob/487d55985d80f85f6b749248c513ec43eae38336/lattices/PaperDefs/P01/Cases.lean#L511)

Key recovery for the ML-KEM parameter sets carried to degrees n ≥ 2^29. The modulus must grow with n (q ≥ 13·n), so the standard's q = 3329 = 13·256 + 1 is in the family only at n = 256, below the threshold.

| Parameter set | n | rank | log₂ q | noise | claimed | verdict | hypotheses that fail | E |
|---|---:|---:|---:|---:|---|---|---|---:|
| ML-KEM-512 | 256 | 2 | 11.7 | 3 | NIST category 1 | does not apply | n ≥ 2^29 | — |
| ML-KEM-768 | 256 | 3 | 11.7 | 2 | NIST category 3 | does not apply | n ≥ 2^29 | — |
| ML-KEM-1024 | 256 | 4 | 11.7 | 2 | NIST category 5 | does not apply | n ≥ 2^29 | — |

## [MLDSALike.KeyRecoveryInFamiliesTheorem](https://github.com/anthropics/formal-math/blob/487d55985d80f85f6b749248c513ec43eae38336/lattices/PaperDefs/P01/Cases.lean#L540)

Recovery of s₁ for the ML-DSA parameter sets carried to degrees n ≥ 2^30. The modulus must grow with n (q ≥ 32736·n), so the standard's q = 8380417 = 32736·256 + 1 is in the family only at n = 256.

| Parameter set | n | rank | log₂ q | noise | claimed | verdict | hypotheses that fail | E |
|---|---:|---:|---:|---:|---|---|---|---:|
| ML-DSA-44 | 256 | 4 | 23.0 | 4,098 | NIST category 2 | does not apply | n ≥ 2^30 | — |
| ML-DSA-65 | 256 | 6×5 | 23.0 | 4,100 | NIST category 3 | does not apply | n ≥ 2^30 | — |
| ML-DSA-87 | 256 | 8×7 | 23.0 | 4,098 | NIST category 5 | does not apply | n ≥ 2^30 | — |
