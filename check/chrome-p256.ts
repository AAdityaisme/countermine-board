/**
 * Checks domains against Chrome's rule that, from 2027-03-15, it intends to stop trusting certificate chains with an
 * ECDSA P-256 CA key (https://blog.google/security/keeping-https-connections-safe-in-chrome/).
 * Usage: `node check/chrome-p256.ts example.com other.org` or `node check/chrome-p256.ts --file domains.txt`.
 * shortcut: inspects the chain this machine's OpenSSL builds from what the server sends; Chrome builds its own path
 * from its root store, so a cross-signed chain can differ. Confirm a flagged domain in Chrome before acting on it.
 */

import { connect, type DetailedPeerCertificate } from "node:tls";
import { readFileSync } from "node:fs";

export interface Link {
  subject: string;
  issuer: string;
  ca: boolean;
  curve?: string;
}

/** Subjects of the CA certificates in `chain` whose key is ECDSA P-256. */
export const p256CaKeys = (chain: Link[]) => chain.filter((l) => l.ca && l.curve === "P-256").map((l) => l.subject);

const name = (fields: { CN?: string; O?: string } | undefined) => fields?.CN ?? fields?.O ?? "?";

/** The certificate chain `host` serves on port 443, leaf first. */
export function chainOf(host: string, timeoutMs = 10_000): Promise<Link[]> {
  return new Promise((resolve, reject) => {
    const socket = connect({ host, port: 443, servername: host, rejectUnauthorized: false }, () => {
      const links: Link[] = [];
      const seen = new Set<string>();
      let cert: DetailedPeerCertificate | undefined = socket.getPeerCertificate(true);
      while (cert?.fingerprint256 && !seen.has(cert.fingerprint256)) {
        seen.add(cert.fingerprint256);
        links.push({ subject: name(cert.subject), issuer: name(cert.issuer), ca: cert.ca, curve: cert.nistCurve });
        cert = cert.issuerCertificate;
      }
      socket.end();
      resolve(links);
    });
    socket.setTimeout(timeoutMs, () => socket.destroy(new Error("timed out")));
    socket.on("error", reject);
  });
}

const row = async (host: string) => {
  try {
    const chain = await chainOf(host);
    const flagged = p256CaKeys(chain);
    const verdict = flagged.length ? `**affected**: P-256 CA key in ${flagged.join(", ")}` : "not affected";
    return `| ${host} | ${verdict} | ${chain[0]?.curve ?? "RSA"} | ${chain.map((l) => l.subject).join(" → ")} |`;
  } catch (e) {
    return `| ${host} | could not connect: ${(e as Error).message} | | |`;
  }
};

if (import.meta.main) {
  const args = process.argv.slice(2);
  const hosts = args[0] === "--file"
    ? readFileSync(args[1], "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"))
    : args;
  const rows = await Promise.all(hosts.map(row));
  console.log(["| domain | Chrome 2027-03-15 | leaf key | chain |", "|---|---|---|---|", ...rows].join("\n"));
}
