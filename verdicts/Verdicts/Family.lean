/-
Family-degree misses: the ML-KEM-like and ML-DSA-like family theorems (anthropics/formal-math,
lattices/PaperDefs/P01/Cases.lean, commit 487d559) speak only of degrees `n ≥ 2^29` and `n ≥ 2^30`.

Each degree set is restated once, and `Iff.rfl` proves that Anthropic's statement quantifies over exactly that set.
If their statement changes, this file stops building.
-/
import PaperDefs.P01.Cases

namespace Verdicts

open QL.Minimal

/-- The degrees of which `MLKEMLike.KeyRecoveryInFamiliesTheorem` speaks. -/
def mlkemFamilyDegrees : Set ℕ := Set.Ici (2 ^ 29)

/-- The degrees of which `MLDSALike.KeyRecoveryInFamiliesTheorem` speaks. -/
def mldsaFamilyDegrees : Set ℕ := Set.Ici (2 ^ 30)

theorem mlkemKeyRecovery_iff : MLKEMLike.KeyRecoveryInFamiliesTheorem ↔
    ∃ program : QuantumProgram, ∃ c : ℕ, ∀ p ∈ MLKEMLike.parameterSets,
      ∀ n ∈ mlkemFamilyDegrees, n.isPowerOfTwo → ∀ q ∈ Set.Icc (13 * n) (2 ^ n), q.Prime →
        program.SolvesAllInstancesButFraction (MLKEMLike.keyRecovery p n q) (told := [n, p.rank])
          (time := 2 ^ (c * n.log2 ^ 2)) (fraction := 2 ^ (-(n : ℝ) / 2 ^ 17)) :=
  Iff.rfl

theorem mldsaKeyRecovery_iff : MLDSALike.KeyRecoveryInFamiliesTheorem ↔
    ∃ program : QuantumProgram, ∃ c : ℕ, ∀ p ∈ MLDSALike.parameterSets,
      ∀ n ∈ mldsaFamilyDegrees, n.isPowerOfTwo → ∀ q ∈ Set.Icc (32736 * n) (2 ^ n), q.Prime →
        program.SolvesAllInstancesButFraction (MLDSALike.keyRecovery p n q) (told := [n, p.rows])
          (time := 2 ^ (c * n.log2 ^ 2)) (fraction := 2 ^ (-(n : ℝ) / 2 ^ 15)) :=
  Iff.rfl

end Verdicts
