/**
 * Deployed lattice parameter sets, each read from its primary source at a pinned version.
 * `noise` bounds the coefficients of both the secret and the error, as the Lean theorems take one bound for both.
 * ML-DSA publishes only t₁, the high bits of t = A s₁ + s₂, so the error an attacker sees is s₂ − t₀ with
 * |t₀| ≤ 2^(d−1) = 4096 (FIPS 204, d = 13); its bound is η + 4096.
 */

export type Family = "ML-KEM" | "ML-DSA" | "FHE";

export interface ParameterSet {
  name: string;
  family: Family;
  /** Ring degree: the ring is Z_q[X]/(X^n + 1). */
  n: number;
  /** Rows of the public matrix A over the ring. */
  rows: number;
  /** Columns of A, the rank of the secret. */
  columns: number;
  /** The exact modulus (for RNS FHE sets, the product of the key-level primes), when the source fixes it. */
  q?: bigint;
  /** Bits of the modulus. */
  log2q: number;
  noise: number;
  /** FIPS 203 and 204 rate their sets in NIST security categories, not bits. */
  nistCategory?: 1 | 2 | 3 | 5;
  /** Classical security the source claims, in bits. */
  claimedBits?: number;
  claimedBitsInferred?: true;
  source: string;
}

/** log₂ of a bigint of any size, exact to double precision. */
export const log2Big = (q: bigint) => {
  const shift = Math.max(0, q.toString(2).length - 53);
  return shift + Math.log2(Number(q >> BigInt(shift)));
};

const FIPS203 = "https://doi.org/10.6028/NIST.FIPS.203";
const FIPS204 = "https://doi.org/10.6028/NIST.FIPS.204";
const SEAL_TAG = "https://github.com/microsoft/SEAL/blob/v4.7.3/native/src/seal";
const SEAL_SOURCE = `${SEAL_TAG}/util/globals.cpp#L21-L70 (moduli), ${SEAL_TAG}/util/rlwe.cpp#L66-L102 (noise)`;
const LATTIGO = "https://github.com/tuneinsight/lattigo/blob/v6.2.0/examples/params.go#L121-L128";

const mlKem = (k: number, eta1: number, category: 1 | 3 | 5): ParameterSet => ({
  name: `ML-KEM-${256 * k}`,
  family: "ML-KEM",
  n: 256,
  rows: k,
  columns: k,
  q: 3329n,
  log2q: Math.log2(3329),
  noise: eta1,
  nistCategory: category,
  source: FIPS203,
});

const mlDsa = (name: string, k: number, l: number, eta: number, category: 2 | 3 | 5): ParameterSet => ({
  name,
  family: "ML-DSA",
  n: 256,
  rows: k,
  columns: l,
  q: 8380417n,
  log2q: Math.log2(8380417),
  noise: eta + 2 ** 12,
  nistCategory: category,
  source: FIPS204,
});

/**
 * SEAL's 128-bit default coefficient modulus for degree n. The secret is ternary and the error comes from SEAL's
 * default centered binomial sampler (SEAL_USE_GAUSSIAN_NOISE is OFF), whose values lie in [−21, 21].
 */
const sealDefault = (n: number, primes: bigint[]): ParameterSet => {
  const q = primes.reduce((a, b) => a * b, 1n);
  return {
    name: `SEAL v4.7.3 default n=${n}`,
    family: "FHE",
    n,
    rows: 1,
    columns: 1,
    q,
    log2q: log2Big(q),
    noise: 21,
    claimedBits: 128,
    source: SEAL_SOURCE,
  };
};

export const parameterSets: ParameterSet[] = [
  mlKem(2, 3, 1),
  mlKem(3, 2, 3),
  mlKem(4, 2, 5),
  mlDsa("ML-DSA-44", 4, 4, 2, 2),
  mlDsa("ML-DSA-65", 6, 5, 4, 3),
  mlDsa("ML-DSA-87", 8, 7, 2, 5),
  sealDefault(1024, [0x7e00001n]),
  sealDefault(2048, [0x3fffffff000001n]),
  sealDefault(4096, [0xffffee001n, 0xffffc4001n, 0x1ffffe0001n]),
  sealDefault(8192, [0x7fffffd8001n, 0x7fffffc8001n, 0xfffffffc001n, 0xffffff6c001n, 0xfffffebc001n]),
  sealDefault(16384, [
    0xfffffffd8001n, 0xfffffffa0001n, 0xfffffff00001n, 0x1fffffff68001n, 0x1fffffff50001n,
    0x1ffffffee8001n, 0x1ffffffea0001n, 0x1ffffffe88001n, 0x1ffffffe48001n,
  ]),
  sealDefault(32768, [
    0x7fffffffe90001n, 0x7fffffffbf0001n, 0x7fffffffbd0001n, 0x7fffffffba0001n, 0x7fffffffaa0001n,
    0x7fffffffa50001n, 0x7fffffff9f0001n, 0x7fffffff7e0001n, 0x7fffffff770001n, 0x7fffffff380001n,
    0x7fffffff330001n, 0x7fffffff2d0001n, 0x7fffffff170001n, 0x7fffffff150001n, 0x7ffffffef00001n,
    0xfffffffff70001n,
  ]),
  {
    // An example set shipped with the library, not a default. Primes are generated at run time from bit sizes, so
    // only log₂ QP is fixed. Default error: discrete Gaussian σ = 3.2 cut at 19.2 (core/rlwe/security.go).
    name: "Lattigo v6.2.0 example CKKS PN16QP1761",
    family: "FHE",
    n: 65536,
    rows: 1,
    columns: 1,
    log2q: 1761,
    noise: 19,
    claimedBits: 128,
    claimedBitsInferred: true,
    source: LATTIGO,
  },
];
