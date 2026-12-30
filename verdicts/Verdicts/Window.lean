/-
Verdict (a): the modulus window of `ModuleLWETheorem`, outside which `Board.lean` proves ML-KEM-512 lies
(anthropics/formal-math, lattices/PaperDefs/P01/Cases.lean, commit 487d559).

The window is restated once, as `moduleLWEWindow`, and `moduleLWETheorem_iff` proves by `Iff.rfl` that
Anthropic's statement quantifies over exactly that set. If their statement changes, this file stops building.
-/
import PaperDefs.P01.Cases

namespace Verdicts

open QL.Minimal

/-- The moduli `q` of which `ModuleLWETheorem` speaks at a rank, a noise bound and a degree `n`. -/
def moduleLWEWindow (rank noise n : ℕ) : Set ℕ := Set.Icc (11 * rank * noise ^ 2 * n) (2 ^ n)

theorem moduleLWETheorem_iff : ModuleLWETheorem ↔ ∃ program : QuantumProgram, ∃ c : ℕ, ∀ rank ≥ (1 : ℕ),
    ∀ᶠ n : ℕ in largePowersOfTwo, ∀ noise ≥ 1, ∀ q ∈ moduleLWEWindow rank noise n,
      ForAllButFraction (2 ^ (-(n : ℝ) / (240 * rank))) fun A : Fin rank → Fin rank → Fin n → Fin q =>
        program.SolvesEveryInstance (moduleLWE A noise) (told := [n, rank, rank])
          (time := 2 ^ (c * rank ^ 8 * n.log2 ^ 2)) :=
  Iff.rfl

end Verdicts
