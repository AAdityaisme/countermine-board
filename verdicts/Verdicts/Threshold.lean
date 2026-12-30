/-
Verdict (b): at rank 1, the rings of SEAL (n = 1024) and the largest FHE ring on the board (n = 2^16) are below
`secretThreshold 1`, so `secretFinder_solves_from` (lattices/proof/QL/Named/MinimalLWE.lean) claims nothing there.
-/
import QL.Named.MinimalLWE

namespace Verdicts

open QL.Minimal

theorem two_pow_108_le_secretThreshold_one : 2 ^ 108 ≤ secretThreshold 1 := by
  unfold secretThreshold
  exact le_max_left _ _

/-- The hypothesis `secretThreshold 1 ≤ 2 ^ a` of `secretFinder_solves_from` fails at every ring up to `2^16`. -/
theorem not_secretThreshold_one_le {a : ℕ} (ha : a ≤ 16) : ¬secretThreshold 1 ≤ 2 ^ a := fun h =>
  absurd (two_pow_108_le_secretThreshold_one.trans (h.trans (Nat.pow_le_pow_right two_pos ha))) (by norm_num)

end Verdicts
