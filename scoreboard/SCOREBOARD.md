# Angainor scoreboard

Which deployed lattice parameter sets meet every hypothesis of the theorems Anthropic formalized on 2026-11-30
([anthropics/formal-math](https://github.com/anthropics/formal-math/blob/487d55985d80f85f6b749248c513ec43eae38336/lattices/README.md) at 487d559, paper 1).

Each theorem says that one quantum program recovers the secret within 2^(c·E) steps of the machine in
[`CryptoDefs/`](https://github.com/anthropics/formal-math/blob/487d55985d80f85f6b749248c513ec43eae38336/lattices/CryptoDefs), for a natural number c ≥ 1 that the statement does not name. That is an
upper bound on the attack's time: where it lies above a set's claimed security, it says nothing about that set.

- **applies**: every hypothesis holds, and the table gives E. Whether 2^(c·E) falls below the claimed security
  depends on c, which the statement does not name. For the program Anthropic's proof builds, c ≥ 1,417,392 is
  proved in Lean (`Verdicts.secretFinderExponent_ge`); another program could have a smaller c.
- **hypotheses met; bound above claim**: all of the lemma's hypotheses hold, and its time bound is far above the claimed security, so
  this is not an attack on the set. The lemma is about one named program, so c is that program's constant, proved
  c ≥ 1,417,392, and the table shows the bound's floor 2^(1,417,392·E).
- **does not apply**: a hypothesis fails, listed in the table, so the theorem says nothing about this set.
- **Lean**: the theorem that `lake build` checks for that verdict, in
  [`Board.lean`](../verdicts/Verdicts/Board.lean); "by type" means the statement's own type excludes the set (a non-square matrix).
  Text after a link says what that theorem proves when it backs only part of the reason.
- **claimed**: FIPS 203 and 204 rate ML-KEM and ML-DSA in NIST security categories; FHE libraries claim bits.

Every parameter links to its source at a pinned version (SEAL v4.7.3, Lattigo v6.2.0, FIPS 203 and 204).
The Lattigo row is an example set the library ships, not a default.

Not checked yet: `ModuleSISTheorem`, `ModuleLWEGeneral.AllRanksTheorem` (Theorem 9.1), Theorem C and
`MessageRecoveryInFamiliesTheorem`.

Regenerate with `node scoreboard/build.ts`; test with `node --test "scoreboard/*.test.ts"`.

## [ModuleLWETheorem](https://github.com/anthropics/formal-math/blob/487d55985d80f85f6b749248c513ec43eae38336/lattices/PaperDefs/P01/Cases.lean#L494)

Search Module-LWE with a square matrix and coefficients bounded by `noise`, for all large enough powers of two n. The statement names no bound on n, so on its own it reaches no fixed parameter set. Anthropic's proof does name one, [secretThreshold](https://github.com/anthropics/formal-math/blob/487d55985d80f85f6b749248c513ec43eae38336/lattices/proof/QL/Minimal/ModuleLWE.lean#L107): 2^108 at rank 1, 2^240 at rank 2. Every set here is far below it. The matrix is uniform; the theorem excludes a 2^(−n/(240·rank)) fraction of matrices.

| Parameter set | n | rank | log₂ q | noise | claimed | verdict | Lean | hypotheses that fail | time bound |
|---|---:|---:|---:|---:|---|---|---|---|---:|
| ML-KEM-512 | 256 | 2 | 11.7 | 3 | NIST category 1 | does not apply | ✓ [Verdicts.Board.ml_kem_512_moduleLWE](../verdicts/Verdicts/Board.lean#L15) | 11·k·noise²·n ≤ q ≤ 2^n; n large enough (no bound stated; the proof's threshold is 2^240) | — |
| ML-KEM-768 | 256 | 3 | 11.7 | 2 | NIST category 3 | does not apply | ✓ [Verdicts.Board.ml_kem_768_moduleLWE](../verdicts/Verdicts/Board.lean#L21) | 11·k·noise²·n ≤ q ≤ 2^n; n large enough (no bound stated; the proof's threshold is 2^396) | — |
| ML-KEM-1024 | 256 | 4 | 11.7 | 2 | NIST category 5 | does not apply | ✓ [Verdicts.Board.ml_kem_1024_moduleLWE](../verdicts/Verdicts/Board.lean#L27) | 11·k·noise²·n ≤ q ≤ 2^n; n large enough (no bound stated; the proof's threshold is 2^528) | — |
| ML-DSA-44 | 256 | 4 | 23.0 | 4,098 | NIST category 2 | does not apply | ✓ [Verdicts.Board.ml_dsa_44_moduleLWE](../verdicts/Verdicts/Board.lean#L33) | 11·k·noise²·n ≤ q ≤ 2^n; n large enough (no bound stated; the proof's threshold is 2^528) | — |
| ML-DSA-65 | 256 | 6×5 | 23.0 | 4,100 | NIST category 3 | does not apply | by type | A square; 11·k·noise²·n ≤ q ≤ 2^n; n large enough (no bound stated; the proof's threshold is 2^864) | — |
| ML-DSA-87 | 256 | 8×7 | 23.0 | 4,098 | NIST category 5 | does not apply | by type | A square; 11·k·noise²·n ≤ q ≤ 2^n; n large enough (no bound stated; the proof's threshold is 2^1152) | — |
| SEAL v4.7.3 default n=1024 | 1,024 | 1 | 27.0 | 21 | 128 bits | does not apply | ✓ [Verdicts.Board.seal_v4_7_3_default_n_1024_moduleLWE](../verdicts/Verdicts/Board.lean#L44): the proof's threshold, 2^108, exceeds n | n large enough (no bound stated; the proof's threshold is 2^108) | — |
| SEAL v4.7.3 default n=2048 | 2,048 | 1 | 54.0 | 21 | 128 bits | does not apply | ✓ [Verdicts.Board.seal_v4_7_3_default_n_2048_moduleLWE](../verdicts/Verdicts/Board.lean#L49): the proof's threshold, 2^108, exceeds n | n large enough (no bound stated; the proof's threshold is 2^108) | — |
| SEAL v4.7.3 default n=4096 | 4,096 | 1 | 109.0 | 21 | 128 bits | does not apply | ✓ [Verdicts.Board.seal_v4_7_3_default_n_4096_moduleLWE](../verdicts/Verdicts/Board.lean#L54): the proof's threshold, 2^108, exceeds n | n large enough (no bound stated; the proof's threshold is 2^108) | — |
| SEAL v4.7.3 default n=8192 | 8,192 | 1 | 218.0 | 21 | 128 bits | does not apply | ✓ [Verdicts.Board.seal_v4_7_3_default_n_8192_moduleLWE](../verdicts/Verdicts/Board.lean#L67): the proof's threshold, 2^108, exceeds n | n large enough (no bound stated; the proof's threshold is 2^108) | — |
| SEAL v4.7.3 default n=16384 | 16,384 | 1 | 438.0 | 21 | 128 bits | does not apply | ✓ [Verdicts.Board.seal_v4_7_3_default_n_16384_moduleLWE](../verdicts/Verdicts/Board.lean#L80): the proof's threshold, 2^108, exceeds n | n large enough (no bound stated; the proof's threshold is 2^108) | — |
| SEAL v4.7.3 default n=32768 | 32,768 | 1 | 881.0 | 21 | 128 bits | does not apply | ✓ [Verdicts.Board.seal_v4_7_3_default_n_32768_moduleLWE](../verdicts/Verdicts/Board.lean#L93): the proof's threshold, 2^108, exceeds n | n large enough (no bound stated; the proof's threshold is 2^108) | — |
| Lattigo v6.2.0 example CKKS PN16QP1761 | 65,536 | 1 | 1761.0 | 19 | 128 bits (inferred) | does not apply | ✓ [Verdicts.Board.lattigo_v6_2_0_example_ckks_pn16qp1761_moduleLWE](../verdicts/Verdicts/Board.lean#L106): the proof's threshold, 2^108, exceeds n | n large enough (no bound stated; the proof's threshold is 2^108) | — |

## [secretFinder_solves_of_room](../verdicts/Verdicts/BelowThreshold.lean)

The named program `secretFinder` from Anthropic's proof, under the hypotheses of the lemma beneath ModuleLWETheorem. It needs n ≥ 3600 at rank 1, far below the proof's threshold 2^108. Its time bound is 2^(c·E) for this program's own c, and c ≥ 1,417,392 is proved in Lean (Verdicts.secretFinderExponent_ge), so the table shows the bound's floor, 2^(1,417,392·E), far above every claimed security. Meeting the hypotheses is not an attack. The fraction is over uniformly random A; SEAL and Lattigo expand A from a seed.

| Parameter set | n | rank | log₂ q | noise | claimed | verdict | Lean | hypotheses that fail | time bound |
|---|---:|---:|---:|---:|---|---|---|---|---:|
| ML-KEM-512 | 256 | 2 | 11.7 | 3 | NIST category 1 | does not apply | ✓ [Verdicts.Board.ml_kem_512_lemma](../verdicts/Verdicts/Board.lean#L17) | n ≥ 3638; (7a+20)^(6k) ≤ q; 10·k·noise²·n < q ≤ 2^n | — |
| ML-KEM-768 | 256 | 3 | 11.7 | 2 | NIST category 3 | does not apply | ✓ [Verdicts.Board.ml_kem_768_lemma](../verdicts/Verdicts/Board.lean#L23) | n ≥ 3591; (7a+20)^(6k) ≤ q; 10·k·noise²·n < q ≤ 2^n | — |
| ML-KEM-1024 | 256 | 4 | 11.7 | 2 | NIST category 5 | does not apply | ✓ [Verdicts.Board.ml_kem_1024_lemma](../verdicts/Verdicts/Board.lean#L29) | n ≥ 5040; (7a+20)^(6k) ≤ q; 10·k·noise²·n < q ≤ 2^n | — |
| ML-DSA-44 | 256 | 4 | 23.0 | 4,098 | NIST category 2 | does not apply | ✓ [Verdicts.Board.ml_dsa_44_lemma](../verdicts/Verdicts/Board.lean#L35) | n ≥ 5040; (7a+20)^(6k) ≤ q; 10·k·noise²·n < q ≤ 2^n | — |
| ML-DSA-65 | 256 | 6×5 | 23.0 | 4,100 | NIST category 3 | does not apply | by type | A square; n ≥ 9360; (7a+20)^(6k) ≤ q; 10·k·noise²·n < q ≤ 2^n | — |
| ML-DSA-87 | 256 | 8×7 | 23.0 | 4,098 | NIST category 5 | does not apply | by type | A square; n ≥ 14400; (7a+20)^(6k) ≤ q; 10·k·noise²·n < q ≤ 2^n | — |
| SEAL v4.7.3 default n=1024 | 1,024 | 1 | 27.0 | 21 | 128 bits | does not apply | ✓ [Verdicts.Board.seal_v4_7_3_default_n_1024_lemma](../verdicts/Verdicts/Board.lean#L46) | n ≥ 3600; (7a+20)^(6k) ≤ q | — |
| SEAL v4.7.3 default n=2048 | 2,048 | 1 | 54.0 | 21 | 128 bits | does not apply | ✓ [Verdicts.Board.seal_v4_7_3_default_n_2048_lemma](../verdicts/Verdicts/Board.lean#L51) | n ≥ 3600 | — |
| SEAL v4.7.3 default n=4096 | 4,096 | 1 | 109.0 | 21 | 128 bits | hypotheses met; bound above claim | ✓ [Verdicts.Board.seal_v4_7_3_default_n_4096_lemma](../verdicts/Verdicts/Board.lean#L60) | all hold | ≥ 2^204,104,448 |
| SEAL v4.7.3 default n=8192 | 8,192 | 1 | 218.0 | 21 | 128 bits | hypotheses met; bound above claim | ✓ [Verdicts.Board.seal_v4_7_3_default_n_8192_lemma](../verdicts/Verdicts/Board.lean#L73) | all hold | ≥ 2^239,539,248 |
| SEAL v4.7.3 default n=16384 | 16,384 | 1 | 438.0 | 21 | 128 bits | hypotheses met; bound above claim | ✓ [Verdicts.Board.seal_v4_7_3_default_n_16384_lemma](../verdicts/Verdicts/Board.lean#L86) | all hold | ≥ 2^277,808,832 |
| SEAL v4.7.3 default n=32768 | 32,768 | 1 | 881.0 | 21 | 128 bits | hypotheses met; bound above claim | ✓ [Verdicts.Board.seal_v4_7_3_default_n_32768_lemma](../verdicts/Verdicts/Board.lean#L99) | all hold | ≥ 2^318,913,200 |
| Lattigo v6.2.0 example CKKS PN16QP1761 | 65,536 | 1 | 1761.0 | 19 | 128 bits (inferred) | hypotheses met; bound above claim | ✓ [Verdicts.Board.lattigo_v6_2_0_example_ckks_pn16qp1761_lemma](../verdicts/Verdicts/Board.lean#L109) | all hold | ≥ 2^362,852,352 |

## [MLKEMLike.KeyRecoveryInFamiliesTheorem](https://github.com/anthropics/formal-math/blob/487d55985d80f85f6b749248c513ec43eae38336/lattices/PaperDefs/P01/Cases.lean#L511)

Key recovery for the ML-KEM parameter sets carried to degrees n ≥ 2^29. The modulus must grow with n (q ≥ 13·n), so the standard's q = 3329 = 13·256 + 1 is in the family only at n = 256, below the threshold.

| Parameter set | n | rank | log₂ q | noise | claimed | verdict | Lean | hypotheses that fail | time bound |
|---|---:|---:|---:|---:|---|---|---|---|---:|
| ML-KEM-512 | 256 | 2 | 11.7 | 3 | NIST category 1 | does not apply | ✓ [Verdicts.Board.ml_kem_512_mlkemFamily](../verdicts/Verdicts/Board.lean#L19) | n ≥ 2^29 | — |
| ML-KEM-768 | 256 | 3 | 11.7 | 2 | NIST category 3 | does not apply | ✓ [Verdicts.Board.ml_kem_768_mlkemFamily](../verdicts/Verdicts/Board.lean#L25) | n ≥ 2^29 | — |
| ML-KEM-1024 | 256 | 4 | 11.7 | 2 | NIST category 5 | does not apply | ✓ [Verdicts.Board.ml_kem_1024_mlkemFamily](../verdicts/Verdicts/Board.lean#L31) | n ≥ 2^29 | — |

## [MLDSALike.KeyRecoveryInFamiliesTheorem](https://github.com/anthropics/formal-math/blob/487d55985d80f85f6b749248c513ec43eae38336/lattices/PaperDefs/P01/Cases.lean#L540)

Recovery of s₁ for the ML-DSA parameter sets carried to degrees n ≥ 2^30. The modulus must grow with n (q ≥ 32736·n), so the standard's q = 8380417 = 32736·256 + 1 is in the family only at n = 256.

| Parameter set | n | rank | log₂ q | noise | claimed | verdict | Lean | hypotheses that fail | time bound |
|---|---:|---:|---:|---:|---|---|---|---|---:|
| ML-DSA-44 | 256 | 4 | 23.0 | 4,098 | NIST category 2 | does not apply | ✓ [Verdicts.Board.ml_dsa_44_mldsaFamily](../verdicts/Verdicts/Board.lean#L37) | n ≥ 2^30 | — |
| ML-DSA-65 | 256 | 6×5 | 23.0 | 4,100 | NIST category 3 | does not apply | ✓ [Verdicts.Board.ml_dsa_65_mldsaFamily](../verdicts/Verdicts/Board.lean#L39) | n ≥ 2^30 | — |
| ML-DSA-87 | 256 | 8×7 | 23.0 | 4,098 | NIST category 5 | does not apply | ✓ [Verdicts.Board.ml_dsa_87_mldsaFamily](../verdicts/Verdicts/Board.lean#L41) | n ≥ 2^30 | — |
