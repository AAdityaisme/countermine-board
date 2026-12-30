/-
A lower bound on `secretFinderExponent`, the constant `c` in the time `2^(c rank⁸ ⌊lg n⌋²)` of the named program
(lattices/proof/QL/Named/MinimalLWE.lean).

`exists_conducts_shape` (lattices/proof/QL/Minimal/ToldDegree.lean) sets `C = 9 · max (2 c e) (T + 14 e)` with
`e = 24 k + 24`, and `exists_returnsSecrets` (Secret.lean) calls it with `c = 3281`, so `C ≥ 9 · 2 · 3281 · 24`.
The kernel reduces closed arithmetic on natural numbers eagerly, so the proof unfolds the data one constant at a time
and makes their leaves variables; a definitional check on the closed data would evaluate them.
-/
import QL.Named.MinimalLWE

namespace Verdicts

open QL QL.Minimal

open Lean Meta Elab Tactic in
/-- Unfolds the constant `c` once in the goal, by `congrArg` over `rfl : c = value`, as `QL.Named.opening` does. -/
elab "unfold_once " i:ident : tactic => do
  let c ← realizeGlobalConstNoOverload i
  liftMetaTactic1 fun g => do
    let T ← instantiateMVars (← g.getType)
    let ci ← getConstInfo c
    let k := mkConst c
    let motive ← withLocalDeclD `y ci.type fun y =>
      mkLambdaFVars #[y] (T.replace fun e => if e.isConstOf c then some y else none)
    let e ← mkExpectedTypeHint (← mkEqRefl k) (← mkEq k ci.value!)
    g.replaceTargetEq (motive.bindingBody!.instantiate1 ci.value!) (← mkCongrArg motive e)

theorem conducts_shape_exponent_ge {c : ℕ} (d) : 9 * (2 * c * 24) ≤ (exists_conducts_shape.xdata (c := c) d).2 := by
  delta QL.Named.MinimalLWE.QL.Minimal.exists_conducts_shape.xdata Named.keep
  dsimp only
  refine le_trans ?_ (Nat.mul_le_mul_left 9 (le_max_left _ _))
  exact Nat.mul_le_mul_left 9 (Nat.mul_le_mul_left _ (Nat.le_add_left _ _))

/-- `c ≥ 1,417,392`: the time bound of `secretFinder` at rank 1 and `n = 4096` is at least `2^(144 · 1,417,392)`. -/
theorem secretFinderExponent_ge : 1417392 ≤ secretFinderExponent := by
  rw [show secretFinderExponent = Prod.snd secretFinderData from Named.after.eq_1 _,
    show secretFinderData = exists_secretFinder.xdata from rfl,
    show exists_secretFinder.xdata.2 = exists_returnsSecrets.xdata.2 from rfl]
  unfold_once QL.Named.MinimalLWE.QL.Minimal.exists_returnsSecrets.xdata
  generalize QL.exists_budgeted.xdata = B
  generalize Room.of_two_pow.xdata shape_pow.xdata = Bu
  exact le_of_eq_of_le (by norm_num) (conducts_shape_exponent_ge (c := 3281) _)

end Verdicts
