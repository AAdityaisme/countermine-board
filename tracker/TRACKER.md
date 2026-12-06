# Who said what about which cryptography

On 2026-12-02 the NSA, CISA and ONCD said that "American SI companies have disclosed discoveries that impact the
security of some cryptography currently in use". On 2026-12-05 OpenAI and Anthropic said the weaknesses "do not affect
NIST's post-quantum standards" and that they are not publishing their methods. No authority has said which primitive
is affected.

This page collects what governments, browsers, the labs, vendors and named experts have said about each primitive
since 2026-11-30, quoted in their own words, with a link to each source. It does not guess at the undisclosed result.
An expert's reading is that expert's opinion, not a finding. A claim that names two primitives appears under both.

Dates are publication dates. Deadlines are listed only where the source states one. Each quote was read on the
linked page, except where the row says it came from a third-party copy.

To check your own domains against Chrome's P-256 rule: `node check/chrome-p256.ts example.com`.

## P-256

| date | who | kind | in their words | deadline |
|---|---|---|---|---|
| 2026-12-02 | [Filippo Valsorda](https://words.filippo.io/nsa-advisory/) | expert | “They are explicitly calling out the P-256 elliptic curve (by exclusion), and Ed25519 (which is the only EdDSA in the NIST specifications).” |  |
| 2026-12-02 | [Filippo Valsorda](https://words.filippo.io/nsa-advisory/) | expert | “This implicates X25519/Curve25519/Ed25519 along with P-256.” |  |
| 2026-12-02 | [Filippo Valsorda](https://words.filippo.io/nsa-advisory/) | expert | “Reading between the lines of today's NSA advisory, that implies 256-bit elliptic curves are likely broken or significantly weaker than we thought.” |  |
| 2026-12-03 | [Chrome (Google)](https://blog.google/security/keeping-https-connections-safe-in-chrome/) | browser | “As of March 15, 2027, Chrome intends to stop trusting Certification Authority (CA) keys using ECDSA P-256 (secp256r1).” | 2027-03-15 |
| 2026-12-03 | [Chrome (Google)](https://blog.google/security/keeping-https-connections-safe-in-chrome/) | browser | “We strongly encourage website operators to migrate their own server's keys away from ECDSA P-256, and to adopt hybrid ML-KEM key agreement (X25519MLKEM768) to ensure your website's traffic is secure from emerging attacks.” |  |
| 2026-12-03 | [Mozilla (Firefox)](https://blog.mozilla.org/en/mozilla/post-quantum-transition/) | browser | “We will continue to prefer X25519MLKEM768 where possible, but promote the use of the stronger P-384 elliptic curve ahead of X25519 and P-256 where hybrid PQ is unavailable.” |  |
| 2026-12-03 | [Mozilla (Firefox)](https://blog.mozilla.org/en/mozilla/post-quantum-transition/) | browser | “Some of the cryptography used in some Firefox components does still use weaker algorithms like P-256, Curve25519, or RSA-2048.” |  |
| 2026-12-03 | [Mozilla (Firefox)](https://blog.mozilla.org/en/mozilla/post-quantum-transition/) | browser | “In parallel, we are evaluating interim mitigations to move away from weaker cryptosystems like P-256 in the Web PKI.” |  |
| 2026-12-03 | [Google Trust Services](https://developers.google.com/public-key-infrastructure/updates/december2026-issuing-ca-defaults) | vendor | “GTS will revoke all P-256 intermediates within the next 90 days.” |  |
| 2026-12-03 | [Bruce Schneier (relaying an unverified tip)](https://www.schneier.com/?p=73093) | expert | “I just heard from a reliable source that ECC P-256 was broken. (Remember that cryptographers have a different definition of “broken” than normal people do.)” |  |

## X25519

| date | who | kind | in their words | deadline |
|---|---|---|---|---|
| 2026-12-02 | [Filippo Valsorda](https://words.filippo.io/nsa-advisory/) | expert | “This implicates X25519/Curve25519/Ed25519 along with P-256.” |  |
| 2026-12-02 | [Filippo Valsorda](https://words.filippo.io/nsa-advisory/) | expert | “Reading between the lines of today's NSA advisory, that implies 256-bit elliptic curves are likely broken or significantly weaker than we thought.” |  |
| 2026-12-03 | [Chrome (Google)](https://blog.google/security/keeping-https-connections-safe-in-chrome/) | browser | “We strongly encourage website operators to migrate their own server's keys away from ECDSA P-256, and to adopt hybrid ML-KEM key agreement (X25519MLKEM768) to ensure your website's traffic is secure from emerging attacks.” |  |
| 2026-12-03 | [Mozilla (Firefox)](https://blog.mozilla.org/en/mozilla/post-quantum-transition/) | browser | “We will continue to prefer X25519MLKEM768 where possible, but promote the use of the stronger P-384 elliptic curve ahead of X25519 and P-256 where hybrid PQ is unavailable.” |  |
| 2026-12-03 | [Mozilla (Firefox)](https://blog.mozilla.org/en/mozilla/post-quantum-transition/) | browser | “Some of the cryptography used in some Firefox components does still use weaker algorithms like P-256, Curve25519, or RSA-2048.” |  |

## Ed25519

| date | who | kind | in their words | deadline |
|---|---|---|---|---|
| 2026-12-02 | [Filippo Valsorda](https://words.filippo.io/nsa-advisory/) | expert | “They are explicitly calling out the P-256 elliptic curve (by exclusion), and Ed25519 (which is the only EdDSA in the NIST specifications).” |  |
| 2026-12-02 | [Filippo Valsorda](https://words.filippo.io/nsa-advisory/) | expert | “This implicates X25519/Curve25519/Ed25519 along with P-256.” |  |
| 2026-12-02 | [Filippo Valsorda](https://words.filippo.io/nsa-advisory/) | expert | “Reading between the lines of today's NSA advisory, that implies 256-bit elliptic curves are likely broken or significantly weaker than we thought.” |  |

## P-384

| date | who | kind | in their words | deadline |
|---|---|---|---|---|
| 2026-12-03 | [Mozilla (Firefox)](https://blog.mozilla.org/en/mozilla/post-quantum-transition/) | browser | “We will continue to prefer X25519MLKEM768 where possible, but promote the use of the stronger P-384 elliptic curve ahead of X25519 and P-256 where hybrid PQ is unavailable.” |  |
| 2026-12-03 | [Google Trust Services](https://developers.google.com/public-key-infrastructure/updates/december2026-issuing-ca-defaults) | vendor | “GTS will temporarily stop ECDSA issuance until new ECDSA intermediates using NIST P-384 or higher keys are deployed.” |  |

## elliptic curves (general)

| date | who | kind | in their words | deadline |
|---|---|---|---|---|
| 2026-12-02 | [NSA (advisory PP-26-4956, as quoted by CSO)](https://www.csoonline.com/article/4256210/nsa-urges-immediate-post-quantum-shift-after-ai-labs-report-cryptography-breakthroughs.html) (quoted from a third-party copy) | government | “elliptic curves other than P-384 or P-521 for ECDH or ECDSA, EdDSA” |  |
| 2026-12-03 | [Cloudflare](https://blog.cloudflare.com/project-quantum-leap/) | vendor | “For us, that means moving every system that depends on RSA or elliptic curve cryptography (together, sometimes called classical cryptography) to post-quantum cryptography, two years sooner than we’d planned.” |  |
| 2026-12-03 | [Bruce Schneier](https://www.schneier.com/?p=73093) | expert | “This implies a break to elliptic curve systems.” |  |
| 2026-12-03 | [Bruce Schneier](https://www.schneier.com/?p=73093) | expert | “Almost certainly not a break that exposes operational systems, but one that significantly weakens the current parameters.” |  |

## RSA

| date | who | kind | in their words | deadline |
|---|---|---|---|---|
| 2026-12-03 | [Mozilla (Firefox)](https://blog.mozilla.org/en/mozilla/post-quantum-transition/) | browser | “Some of the cryptography used in some Firefox components does still use weaker algorithms like P-256, Curve25519, or RSA-2048.” |  |
| 2026-12-03 | [Cloudflare](https://blog.cloudflare.com/project-quantum-leap/) | vendor | “For us, that means moving every system that depends on RSA or elliptic curve cryptography (together, sometimes called classical cryptography) to post-quantum cryptography, two years sooner than we’d planned.” |  |

## ML-KEM

| date | who | kind | in their words | deadline |
|---|---|---|---|---|
| 2026-11-30 | [CIRG](https://cirg.org/statements/1/) | expert | “At present, when applied to NIST’s structured-lattice standards (currently ML-KEM and ML-DSA), Anthropic’s attack algorithm requires vastly more computation than the best previously known attacks.” |  |
| 2026-12-01 | [UK NCSC](http://www.ncsc.gov.uk/news/ncsc-statement-on-recent-post-quantum-cryptography-research) | government | “While this is significant theoretical work, it does not represent a threat to the standardised and deployed lattice-based post-quantum cryptography algorithms ML-KEM and ML-DSA.” |  |
| 2026-12-01 | [Anthropic (formal-math lattices README)](https://github.com/anthropics/formal-math/tree/main/lattices) | lab | “The results are asymptotic, and the algorithms are not practical for the parameter sets of ML-KEM and ML-DSA.” |  |
| 2026-12-02 | [Filippo Valsorda](https://words.filippo.io/nsa-advisory/) | expert | “ML-DSA and ML-KEM are doing fine and it’s what we need to move to ASAP, much quicker than we had planned.” |  |
| 2026-12-03 | [Chrome (Google)](https://blog.google/security/keeping-https-connections-safe-in-chrome/) | browser | “We strongly encourage website operators to migrate their own server's keys away from ECDSA P-256, and to adopt hybrid ML-KEM key agreement (X25519MLKEM768) to ensure your website's traffic is secure from emerging attacks.” |  |
| 2026-12-03 | [Mozilla (Firefox)](https://blog.mozilla.org/en/mozilla/post-quantum-transition/) | browser | “We will continue to prefer X25519MLKEM768 where possible, but promote the use of the stronger P-384 elliptic curve ahead of X25519 and P-256 where hybrid PQ is unavailable.” |  |

## ML-DSA

| date | who | kind | in their words | deadline |
|---|---|---|---|---|
| 2026-11-30 | [CIRG](https://cirg.org/statements/1/) | expert | “At present, when applied to NIST’s structured-lattice standards (currently ML-KEM and ML-DSA), Anthropic’s attack algorithm requires vastly more computation than the best previously known attacks.” |  |
| 2026-12-01 | [UK NCSC](http://www.ncsc.gov.uk/news/ncsc-statement-on-recent-post-quantum-cryptography-research) | government | “While this is significant theoretical work, it does not represent a threat to the standardised and deployed lattice-based post-quantum cryptography algorithms ML-KEM and ML-DSA.” |  |
| 2026-12-01 | [Anthropic (formal-math lattices README)](https://github.com/anthropics/formal-math/tree/main/lattices) | lab | “The results are asymptotic, and the algorithms are not practical for the parameter sets of ML-KEM and ML-DSA.” |  |
| 2026-12-02 | [Filippo Valsorda](https://words.filippo.io/nsa-advisory/) | expert | “ML-DSA and ML-KEM are doing fine and it’s what we need to move to ASAP, much quicker than we had planned.” |  |

## lattice cryptography

| date | who | kind | in their words | deadline |
|---|---|---|---|---|
| 2026-11-30 | [CIRG](https://cirg.org/statements/1/) | expert | “At present, when applied to NIST’s structured-lattice standards (currently ML-KEM and ML-DSA), Anthropic’s attack algorithm requires vastly more computation than the best previously known attacks.” |  |
| 2026-12-01 | [UK NCSC](http://www.ncsc.gov.uk/news/ncsc-statement-on-recent-post-quantum-cryptography-research) | government | “While this is significant theoretical work, it does not represent a threat to the standardised and deployed lattice-based post-quantum cryptography algorithms ML-KEM and ML-DSA.” |  |
| 2026-12-01 | [Anthropic (formal-math lattices README)](https://github.com/anthropics/formal-math/tree/main/lattices) | lab | “The results are asymptotic, and the algorithms are not practical for the parameter sets of ML-KEM and ML-DSA.” |  |
| 2026-12-04 | [Shafi Goldwasser (Fortune)](https://fortune.com/2026/12/04/ai-quantum-computing-cryptography-goldwasser-anthropic-lattice/) | expert | “The privately disclosed discoveries are distinct from Anthropic's publicly released research on lattice cryptography.” |  |

## Unnamed: statements that name no primitive

| date | who | kind | in their words | deadline |
|---|---|---|---|---|
| 2026-11-30 | [CIRG](https://cirg.org/statements/1/) | expert | “At present, the reported attack falls far short of compromising the current NIST standards, and delaying the transition would prolong reliance on existing systems that can be broken with far fewer quantum resources than this new attack requires.” |  |
| 2026-12-02 | [NSA (press statement, as quoted by CSO)](https://www.csoonline.com/article/4256210/nsa-urges-immediate-post-quantum-shift-after-ai-labs-report-cryptography-breakthroughs.html) (quoted from a third-party copy) | government | “Frontier SI companies have engaged with the US government to responsibly disclose recent discoveries that impact the security of some cryptographic systems currently in use…” |  |
| 2026-12-02 | [ONCD / NSA / CISA](https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities) | government | “Our current assessment, in consultation with these technology companies, is that recent SI advances do not present an immediate and widespread threat to that cryptography.” |  |
| 2026-12-02 | [Amazon, Anthropic, Apple, Cloudflare, Google, Meta, Microsoft, OpenAI, Oracle](https://www.anthropic.com/news/joint-statement-post-quantum-cryptography) | vendor | “We strongly support the guidance issued by the U.S. government urging organizations to move to the algorithms in the National Institute of Standards and Technology (NIST) Post-Quantum Cryptography (PQC) standards and to accelerate the migration as soon as possible.” |  |
| 2026-12-02 | [UK NCSC](http://www.ncsc.gov.uk/news/ncsc-advises-urgent-action-on-migration-to-post-quantum-cryptography) | government | “Today's advisory from our US counterparts, NSA, which discusses a threat to certain forms of cryptographic systems currently in use, reflects the importance of our advice that organisations with high value data, running critical systems, or with complex technical dependencies, should be working towards the NCSC's advised timelines to post-quantum cryptography (PQC) migration, with a particular focus on completing the highest priority actions by 1st January 2031.” | 2031-01-01 |
| 2026-12-05 | [OpenAI and Anthropic](https://openai.com/index/joint-statement-recent-advances-cryptography) | lab | “These findings do not affect NIST’s post-quantum standards and they aren’t an immediate threat to the public.” |  |
| 2026-12-05 | [OpenAI and Anthropic](https://openai.com/index/joint-statement-recent-advances-cryptography) | lab | “The weaknesses are in the underlying mathematics and have always existed.” |  |
