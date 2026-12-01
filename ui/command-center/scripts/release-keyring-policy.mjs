import { createPublicKey } from "node:crypto";

const ROOT_KEYS = ["schemaVersion", "keys"];
const ENTRY_KEYS = [
  "keyId", "algorithm", "publicKeyPem", "status",
  "notBefore", "notAfter", "verifyUntil",
];

function exactKeys(value, expected, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(label + " must be an object.");
  }
  const actual = Object.keys(value).sort();
  const wanted = [...expected].sort();
  if (actual.length !== wanted.length || actual.some((key, i) => key !== wanted[i])) {
    throw new Error(label + " contains missing or unexpected fields.");
  }
}

function validTimestamp(value, label, nullable = false) {
  if (nullable && value === null) return null;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) {
    throw new Error(label + " must be a canonical UTC ISO timestamp.");
  }
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString() !== value) {
    throw new Error(label + " is not a valid timestamp.");
  }
  return parsed;
}

export function parseTrustedReleaseKeyring(keyringJson) {
  if (typeof keyringJson !== "string" || !keyringJson.trim()) {
    throw new Error("Externally provisioned trusted release keyring JSON is required.");
  }
  let keyring;
  try {
    keyring = JSON.parse(keyringJson);
  } catch {
    throw new Error("Trusted release keyring must be valid JSON.");
  }
  exactKeys(keyring, ROOT_KEYS, "Trusted release keyring");
  if (keyring.schemaVersion !== 1 || !Array.isArray(keyring.keys) || keyring.keys.length === 0) {
    throw new Error("Unsupported or empty trusted release keyring.");
  }

  const seen = new Set();
  const activeCount = keyring.keys.filter(entry => entry && entry.status === "active").length;
  if (activeCount > 1) {
    throw new Error("Trusted release keyring may contain only one active signing key.");
  }
  const entries = keyring.keys.map(entry => {
    exactKeys(entry, ENTRY_KEYS, "Trusted release key entry");
    if (typeof entry.keyId !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._-]{2,127}$/.test(entry.keyId) ||
        seen.has(entry.keyId)) {
      throw new Error("Trusted release key IDs must be unique valid identifiers.");
    }
    seen.add(entry.keyId);
    if (entry.algorithm !== "Ed25519" ||
        !["active", "retired", "revoked"].includes(entry.status) ||
        typeof entry.publicKeyPem !== "string" || !entry.publicKeyPem.trim()) {
      throw new Error("Trusted release key entry has invalid algorithm, status or public key.");
    }
    let publicKey;
    try {
      publicKey = createPublicKey(entry.publicKeyPem);
    } catch {
      throw new Error("Trusted release public key cannot be parsed: " + entry.keyId);
    }
    if (publicKey.asymmetricKeyType !== "ed25519") {
      throw new Error("Trusted release public key must use Ed25519: " + entry.keyId);
    }

    const notBefore = validTimestamp(entry.notBefore, "notBefore");
    const notAfter = validTimestamp(entry.notAfter, "notAfter", true);
    const verifyUntil = validTimestamp(entry.verifyUntil, "verifyUntil", true);
    if (notAfter !== null && notAfter <= notBefore) {
      throw new Error("Key notAfter must be later than notBefore: " + entry.keyId);
    }
    if (entry.status === "retired" && verifyUntil === null) {
      throw new Error("Retired keys require a verifyUntil deadline: " + entry.keyId);
    }
    if (entry.status !== "retired" && verifyUntil !== null) {
      throw new Error("Only retired keys may define verifyUntil: " + entry.keyId);
    }
    return Object.freeze({ ...entry, publicKey, notBefore, notAfter, verifyUntil });
  });

  return Object.freeze({ schemaVersion: 1, keys: Object.freeze(entries) });
}

export function resolveTrustedReleaseKey({
  keyringJson,
  keyId,
  operation = "verify",
  now = Date.now(),
}) {
  if (!["sign", "verify"].includes(operation)) {
    throw new Error("Release key operation must be sign or verify.");
  }
  if (!Number.isFinite(now)) throw new Error("Release key evaluation time is invalid.");
  const keyring = parseTrustedReleaseKeyring(keyringJson);
  const entry = keyring.keys.find(key => key.keyId === keyId);
  if (!entry) throw new Error("Release attestation references an unknown key ID.");

  if (entry.status === "revoked") {
    throw new Error("Release signing key is revoked: " + keyId);
  }
  if (now < entry.notBefore || (entry.notAfter !== null && now > entry.notAfter)) {
    throw new Error("Release signing key is outside its validity period: " + keyId);
  }
  if (operation === "sign" && entry.status !== "active") {
    throw new Error("Only active release keys may sign new releases: " + keyId);
  }
  if (operation === "verify" && entry.status === "retired" && now > entry.verifyUntil) {
    throw new Error("Retired release key verification window has expired: " + keyId);
  }
  return Object.freeze({
    keyId: entry.keyId,
    status: entry.status,
    publicKey: entry.publicKey,
    publicKeyPem: entry.publicKeyPem,
  });
}

export function assertReleasePrivateKeyMatchesTrustedKey(privateKey, trustedKey) {
  if (!privateKey || privateKey.asymmetricKeyType !== "ed25519" ||
      !trustedKey || !trustedKey.publicKey) {
    throw new Error("Ed25519 private key and trusted key entry are required.");
  }
  const privatePublicDer = createPublicKey(privateKey)
    .export({ type: "spki", format: "der" });
  const trustedPublicDer = trustedKey.publicKey.export({ type: "spki", format: "der" });
  if (!privatePublicDer.equals(trustedPublicDer)) {
    throw new Error("Release private key does not match the active trusted key ID.");
  }
}
