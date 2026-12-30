/-
Verdict (c): the named program `secretFinder` solves Module-LWE far below `secretThreshold`.

`exists_secretFinder` (lattices/proof/QL/Minimal/ModuleLWE.lean) asks for `n ≥ secretThreshold rank` (2^108 at rank 1)
only to get `(7a + 20)^(6 rank) ≤ q` from `q ≥ n`. The lemma under it, `exists_returnsSecrets`
(lattices/proof/QL/Minimal/Secret.lean), needs that bound on `q` itself, `n ≥ fromN` (3600 at rank 1) and
`log₂ q ≤ n`. `secretFinder_solves_of_room` states the named program's guarantee under exactly those hypotheses.

The private lemmas below are copied from lattices/proof/QL/Minimal/ModuleLWE.lean
(anthropics/formal-math, commit 487d559), Copyright (c) 2026 Anthropic, PBC, released under Apache 2.0.
-/
import QL.Named.MinimalLWE

namespace Verdicts

open QL QL.Minimal Crypto

section Copied

variable {n d q η : ℕ}

theorem normSq_le (s : BoundedVector n d η) : ∑ j, normSq (fun t => (s j t : ℤ)) ≤ d * (n * η ^ 2) := by
  have entry (j t) : (s j t : ℤ) ^ 2 ≤ η ^ 2 := sq_le_sq' (Finset.mem_Icc.1 (s j t).2).1 (Finset.mem_Icc.1 (s j t).2).2
  calc ∑ j, normSq (fun t => (s j t : ℤ))
      ≤ ∑ _ : Fin d, ∑ _ : Fin n, (η : ℤ) ^ 2 := Finset.sum_le_sum fun j _ => Finset.sum_le_sum fun t _ => entry j t
    _ = d * (n * η ^ 2) := by simp

theorem short (hd : 1 ≤ d) (hq : 10 * d * η ^ 2 * n < q) (s e : BoundedVector n d η) :
    ((5 ^ d : ℕ) : ℤ) ^ 2 * keyNormSq (.of (s · ·)) (.of (e · ·)) ^ (d + d) < q ^ (2 * d) := by
  have norm : keyNormSq (.of (s · ·)) (.of (e · ·)) ≤ d * (n * η ^ 2) + d * (n * η ^ 2) :=
    add_le_add (normSq_le s) (normSq_le e)
  have nonneg : 0 ≤ keyNormSq (.of (s · ·)) (.of (e · ·)) := by
    unfold keyNormSq
    positivity
  calc ((5 ^ d : ℕ) : ℤ) ^ 2 * keyNormSq (.of (s · ·)) (.of (e · ·)) ^ (d + d)
      ≤ ((5 ^ d : ℕ) : ℤ) ^ 2 * (d * (n * η ^ 2) + d * (n * η ^ 2) : ℤ) ^ (d + d) := by gcongr
    _ = (5 * (d * (n * η ^ 2) + d * (n * η ^ 2)) : ℤ) ^ (2 * d) := by
        rw [mul_pow, ← two_mul d, Nat.cast_pow, ← pow_mul, mul_comm d 2, Nat.cast_ofNat]
    _ < (q : ℤ) ^ (2 * d) := by
        refine pow_lt_pow_left₀ ?_ (by positivity) (by omega)
        have cast : (10 * d * η ^ 2 * n : ℤ) < q := by exact_mod_cast hq
        linarith

variable {P : Prog Empty Empty} {T : ℕ}

theorem successProb_eq (A : Fin d → Fin d → Fin n → Fin q) (s e : BoundedVector n d η) :
    (moduleLWE A η).successProb P.withCoin [n, d, d] T (s, e) =
      outputWeight P [n, d, d] T ((moduleLWE A η).input (s, e)) fun y => ∀ j t, read n y j t = s j t :=
  successProb_winScore P _ T (s, e) (Inst := (moduleLWE A η).Inst) (win := fun x y => ∀ j t, read n y j t = x.1 j t)

theorem le_successProb [NeZero n] {A : Fin d → Fin d → Fin n → Fin q} (hd : 1 ≤ d)
    (hq : 10 * d * η ^ 2 * n < q) (high : q ≤ 2 ^ n) (h : ReturnsSecrets P T (5 ^ d) (rows A))
    (s e : BoundedVector n d η) : 3 / 4 ≤ (moduleLWE A η).successProb P.withCoin [n, d, d] T (s, e) := by
  have q_pos : (0 : ℤ) < q := by omega
  let b (i t) : ℤ := (negacyclicMulVec A (s · ·) i t + e i t) % q
  let w : InstanceWord n d d n := (modulusWord n q, matrixWord n A, spell n b)
  have fits := fits_of_le NeZero.one_le high
  have residues : w.2.2.mat = .of b :=
    fits.mat_spell fun _ _ => ⟨Int.emod_nonneg _ q_pos.ne', (Int.emod_lt_of_pos _ q_pos).le⟩
  have key : IsKey (5 ^ d) q w.2.1.mat w.2.2.mat (.of (s · ·)) (.of (e · ·)) := by
    refine ⟨fun i => mem_span_iff.2 fun t => ?_, short hd hq s e⟩
    have product := fits.coef_mulVec A (s · ·) i t
    rw [map_sub, map_add, Pi.sub_apply, Pi.add_apply, residues,
      Negacyclic.coefficients_ofCoefficients,
      Negacyclic.coefficients_ofCoefficients]
    exact product ▸ Int.dvd_emod_sub_self
  have found := h w _ _ fits.mat_modulusWord (fits.mat_matrixWord A) key
  refine (found.trans (outputWeight_mono fun y spells j t => ?_)).trans_eq (successProb_eq A s e).symm
  rw [read_eq, spells, Matrix.of_apply]

theorem probK_le (hd : 1 ≤ d) : MLWE.probK (MLWE.etaOf (5 ^ d : ℕ) (d + d)) ≤ 240 * d := by
  have ratio : (5 / 4 : ℚ) ≤ (5 / 4) ^ d := le_self_pow₀ (by norm_num) (by omega)
  have square : (2 : ℚ) ^ (d + d) = 4 ^ d := by rw [pow_add, ← mul_pow]; norm_num
  have large : (4 : ℚ) ^ d < 5 ^ d := pow_lt_pow_left₀ (by norm_num) (by norm_num) (by omega)
  have quarter : (1 / 4 : ℚ) ≤ min 1 ((5 / 4) ^ d - 1) := le_min (by norm_num) (by linarith)
  have pos : (0 : ℚ) < d := by exact_mod_cast hd
  rw [MLWE.probK, MLWE.etaOf, MLWE.baseOf, Nat.ceil_le]
  push_cast
  rw [ite_eq_left (square ▸ large), square, ← div_pow, div_div_eq_mul_div, div_le_iff₀ (by linarith)]
  nlinarith

end Copied

/-- The argument of `exists_secretFinder` for any program `P` and constant `c` with the property that
`exists_returnsSecrets` proves, with that property's hypotheses and those of `le_successProb` in place of
`secretThreshold rank ≤ 2 ^ a`. The fraction is over uniformly random `A`. -/
theorem solves_of_returnsSecrets {P : Machine.Source} {c : ℕ}
    (h : ∀ D a q, 1 ≤ D → 1 ≤ a → MLWE.fromN (D + D) (MLWE.etaOf (5 ^ D : ℕ) (D + D)) ≤ 2 ^ a → 2 ≤ q →
      (7 * a + 20) ^ (3 * (D + D)) ≤ q → q.log2 ≤ 2 ^ a →
        2 ^ 2 ^ a * Nat.card {A : Fin (D * D) → Fin (2 ^ a) → Fin q //
          ¬ReturnsSecrets P.long (2 ^ (c * D ^ 8 * a ^ 2)) (5 ^ D) A} ^ MLWE.probK (MLWE.etaOf (5 ^ D : ℕ) (D + D)) ≤
            (q ^ (D * D * 2 ^ a)) ^ MLWE.probK (MLWE.etaOf (5 ^ D : ℕ) (D + D)))
    {d a η q : ℕ} (hd : 1 ≤ d) (degree : MLWE.fromN (d + d) (MLWE.etaOf (5 ^ d : ℕ) (d + d)) ≤ 2 ^ a)
    (low : (7 * a + 20) ^ (3 * (d + d)) ≤ q) (room : 10 * d * η ^ 2 * 2 ^ a < q) (high : q ≤ 2 ^ 2 ^ a) :
    ForAllButFraction (2 ^ (-((2 ^ a : ℕ) : ℝ) / (240 * d))) fun A : Fin d → Fin d → Fin (2 ^ a) → Fin q =>
      QuantumProgram.SolvesEveryInstance P.long.withCoin (moduleLWE A η) (told := [2 ^ a, d, d]) (time := 2 ^ (c * d ^ 8 * a ^ 2)) := by
  have eleven : 2 ^ 11 ≤ 2 ^ a := (le_max_left _ _).trans degree
  have ha : 1 ≤ a := le_trans (by norm_num) ((Nat.pow_le_pow_iff_right one_lt_two).1 eleven)
  have two_le : 2 ≤ q := by
    have := Nat.le_self_pow (n := 3 * (d + d)) (by omega) (7 * a + 20)
    omega
  have : NeZero q := ⟨by omega⟩
  have few := h d a q hd ha degree two_le low (log2_le high)
  have missed : Nat.card {A : Fin d → Fin d → Fin (2 ^ a) → Fin q //
        ¬QuantumProgram.SolvesEveryInstance P.long.withCoin (moduleLWE A η) [2 ^ a, d, d] (2 ^ (c * d ^ 8 * a ^ 2))} ≤
      Nat.card {A : Fin (d * d) → Fin (2 ^ a) → Fin q // ¬ReturnsSecrets P.long (2 ^ (c * d ^ 8 * a ^ 2)) (5 ^ d) A} :=
    Nat.card_le_card_of_injective
      (Subtype.map rows fun _ => mt fun all ⟨s, e⟩ => le_trans (by norm_num) (le_successProb hd room high all s e))
      (Subtype.map_injective _ rows_injective)
  have total : Nat.card (Fin d → Fin d → Fin (2 ^ a) → Fin q) = q ^ (d * d * 2 ^ a) := by
    simp only [Nat.card_eq_fintype_card, Fintype.card_fun, Fintype.card_fin, ← pow_mul]
    ring
  refine forAllButFraction_of_pow_le (by exact_mod_cast probK_le hd) (le_trans ?_ (total ▸ few))
  gcongr

/-- `secretFinder_solves_from` with the hypotheses of `solves_of_returnsSecrets` in place of `secretThreshold`.
`def … from` reads `secretFinderData` off `exists_secretFinder`, whose data repackage those of
`exists_returnsSecrets`. The proof only rewrites, one definition or component at a time: the kernel reduces closed
arithmetic on natural numbers eagerly, so a definitional check on a closed term with `secretFinderExponent` in it
would evaluate the extracted data. The data become a variable before the last step, as in the tactic `named`. -/
theorem secretFinder_solves_of_room {d a η q : ℕ} (hd : 1 ≤ d)
    (degree : MLWE.fromN (d + d) (MLWE.etaOf (5 ^ d : ℕ) (d + d)) ≤ 2 ^ a)
    (low : (7 * a + 20) ^ (3 * (d + d)) ≤ q) (room : 10 * d * η ^ 2 * 2 ^ a < q) (high : q ≤ 2 ^ 2 ^ a) :
    ForAllButFraction (2 ^ (-((2 ^ a : ℕ) : ℝ) / (240 * d))) fun A : Fin d → Fin d → Fin (2 ^ a) → Fin q =>
      secretFinder.SolvesEveryInstance (moduleLWE A η) (told := [2 ^ a, d, d])
        (time := 2 ^ (secretFinderExponent * d ^ 8 * a ^ 2)) := by
  rw [show secretFinder = exists_secretFinder.xdata.1.long.withCoin from rfl,
    show secretFinderExponent = Prod.snd secretFinderData from Named.after.eq_1 _,
    show secretFinderData = exists_secretFinder.xdata from rfl,
    show exists_secretFinder.xdata.1 = exists_returnsSecrets.xdata.1 from rfl,
    show exists_secretFinder.xdata.2 = exists_returnsSecrets.xdata.2 from rfl]
  have h := exists_returnsSecrets.xby.2
  generalize exists_returnsSecrets.xdata = X at h ⊢
  obtain ⟨P, c⟩ := X
  exact solves_of_returnsSecrets h hd degree low room high

end Verdicts

namespace Verdicts

open QL QL.Minimal Crypto

/-- `secretFinder_solves_of_room`'s degree bound at rank 1: `max 2^11 (240 · (2 + ⌊lg 240⌋ + 6))`. -/
theorem fromN_one : MLWE.fromN (1 + 1) (MLWE.etaOf (5 ^ 1 : ℕ) (1 + 1)) = 3600 := by
  have k : MLWE.probK (MLWE.etaOf (5 ^ 1 : ℕ) (1 + 1)) = 240 := by
    norm_num [MLWE.probK, MLWE.etaOf, MLWE.baseOf]
  have lg : Nat.log2 240 = 7 := by decide
  rw [MLWE.fromN, k, lg]
  norm_num

/-- Rings of degree below 3600 are outside `secretFinder_solves_of_room` at rank 1, not only below the threshold. -/
theorem below_lemma_one {a : ℕ} (h : 2 ^ a < 3600) :
    ¬MLWE.fromN (1 + 1) (MLWE.etaOf (5 ^ 1 : ℕ) (1 + 1)) ≤ 2 ^ a := by
  rw [fromN_one]
  omega

/-- `secretFinder_solves_of_room` at rank 1, with the degree bound evaluated and `q ≤ 2^(2^a)` split at `2^b`. -/
theorem inside_lemma_one {a η q b : ℕ} (degree : 3600 ≤ 2 ^ a) (low : (7 * a + 20) ^ 6 ≤ q)
    (room : 10 * η ^ 2 * 2 ^ a < q) (high : q ≤ 2 ^ b) (hb : b ≤ 2 ^ a) :
    ForAllButFraction (2 ^ (-((2 ^ a : ℕ) : ℝ) / 240)) fun A : Fin 1 → Fin 1 → Fin (2 ^ a) → Fin q =>
      secretFinder.SolvesEveryInstance (moduleLWE A η) (told := [2 ^ a, 1, 1])
        (time := 2 ^ (secretFinderExponent * a ^ 2)) := by
  have h := secretFinder_solves_of_room (d := 1) (a := a) (η := η) (q := q) le_rfl (fromN_one ▸ degree)
    (by simpa using low) (by simpa using room) (high.trans (Nat.pow_le_pow_right two_pos hb))
  have fraction : (2 : ℝ) ^ (-((2 ^ a : ℕ) : ℝ) / (240 * ((1 : ℕ) : ℝ))) = 2 ^ (-((2 ^ a : ℕ) : ℝ) / 240) := by
    norm_num
  have time (c : ℕ) : c * 1 ^ 8 * a ^ 2 = c * a ^ 2 := by ring
  rwa [fraction, time] at h

end Verdicts
