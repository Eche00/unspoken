import { wordlist } from "@scure/bip39/wordlists/english";

export const WORD_COUNT = 8; // ~88 bits; safer than 6 now that derivation happens client-side

// 65536 is a multiple of 2048, so the modulo adds no bias
export function generatePhrase(): string[] {
  const r = crypto.getRandomValues(new Uint16Array(WORD_COUNT));
  return Array.from(r, (n) => wordlist[n % wordlist.length]);
}

export function normalizePhrase(p: string) {
  return p.trim().toLowerCase().replace(/\s+/g, " ");
}

// phrase -> deterministic hidden email + password
export async function deriveCredentials(phrase: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(phrase), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode("unspoken.link/v1"), iterations: 600_000 }, key, 384);
  const hex = Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, "0")).join("");
  return {
    email: `${hex.slice(0, 32)}@unspoken.link`, // 32 hex chars, under the 64-char local-part limit
    password: hex.slice(32), // 64 hex chars
  };
}
