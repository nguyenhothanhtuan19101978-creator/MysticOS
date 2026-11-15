const VAULT_FORMAT = "mysticos-excel-vault";
const VAULT_VERSION = 1;
const KDF_ITERATIONS = 600_000;
const SALT_BYTES = 16;
const IV_BYTES = 12;
const KEY_BITS = 256;
const MIN_PASSPHRASE_LENGTH = 12;
const VERIFIER = new TextEncoder().encode("MysticOS Excel Center vault verifier v1");

export interface WorkbookArchiveVaultCredentials {
    readonly format: typeof VAULT_FORMAT;
    readonly version: typeof VAULT_VERSION;
    readonly kdf: "PBKDF2-SHA-256";
    readonly iterations: typeof KDF_ITERATIONS;
    readonly saltBase64: string;
    readonly verifierIvBase64: string;
    readonly verifierCiphertextBase64: string;
}

export interface WorkbookArchiveSessionCiphertext {
    readonly format: "mysticos-excel-session-record";
    readonly version: 1;
    readonly archiveId: string;
    readonly ivBase64: string;
    readonly ciphertextBase64: string;
}

export interface WorkbookArchiveSessionOptions {
    readonly cryptoProvider?: Crypto;
}

function providerOf(value?: Crypto): Crypto {
    const provider = value ?? globalThis.crypto;
    if (!provider?.subtle || typeof provider.getRandomValues !== "function") {
        throw new Error("Web Crypto is unavailable; the archive vault cannot be unlocked.");
    }
    return provider;
}

function toBuffer(bytes: Uint8Array): ArrayBuffer {
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    return copy.buffer;
}

function encode(bytes: Uint8Array): string {
    let binary = "";
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + 0x8000, bytes.length)));
    }
    return btoa(binary);
}

function decode(value: string): Uint8Array {
    if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value)) {
        throw new Error("Vault metadata contains malformed base64.");
    }
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return bytes;
}

function validatePassphrase(passphrase: string): void {
    if (typeof passphrase !== "string" || passphrase.length < MIN_PASSPHRASE_LENGTH) {
        throw new Error(`Use a unique passphrase of at least ${MIN_PASSPHRASE_LENGTH} characters.`);
    }
}

function validateCredentials(value: WorkbookArchiveVaultCredentials): void {
    if (!value || value.format !== VAULT_FORMAT || value.version !== VAULT_VERSION ||
        value.kdf !== "PBKDF2-SHA-256" || value.iterations !== KDF_ITERATIONS) {
        throw new Error("Unsupported or malformed Excel Center vault metadata.");
    }
    if (decode(value.saltBase64).byteLength !== SALT_BYTES ||
        decode(value.verifierIvBase64).byteLength !== IV_BYTES ||
        decode(value.verifierCiphertextBase64).byteLength !== VERIFIER.byteLength + 16) {
        throw new Error("Excel Center vault metadata has invalid cryptographic parameters.");
    }
}

async function deriveKey(passphrase: string, salt: Uint8Array, provider: Crypto): Promise<CryptoKey> {
    const material = await provider.subtle.importKey(
        "raw", toBuffer(new TextEncoder().encode(passphrase)), "PBKDF2", false, ["deriveKey"]
    );
    return provider.subtle.deriveKey({
        name: "PBKDF2", hash: "SHA-256", salt: toBuffer(salt), iterations: KDF_ITERATIONS
    }, material, { name: "AES-GCM", length: KEY_BITS }, false, ["encrypt", "decrypt"]);
}

function aad(label: string): ArrayBuffer {
    return toBuffer(new TextEncoder().encode(`mysticos-excel-vault:v1:${label}`));
}

async function encryptWithKey(
    key: CryptoKey, bytes: Uint8Array, label: string, provider: Crypto
): Promise<{ iv: Uint8Array; ciphertext: Uint8Array }> {
    const iv = provider.getRandomValues(new Uint8Array(IV_BYTES));
    const result = await provider.subtle.encrypt(
        { name: "AES-GCM", iv: toBuffer(iv), additionalData: aad(label), tagLength: 128 },
        key, toBuffer(bytes)
    );
    return { iv, ciphertext: new Uint8Array(result) };
}

async function decryptWithKey(
    key: CryptoKey, iv: Uint8Array, ciphertext: Uint8Array, label: string, provider: Crypto
): Promise<Uint8Array> {
    const result = await provider.subtle.decrypt(
        { name: "AES-GCM", iv: toBuffer(iv), additionalData: aad(label), tagLength: 128 },
        key, toBuffer(ciphertext)
    );
    return new Uint8Array(result);
}

/** Creates non-secret vault metadata. The derived key is never returned or persisted. */
export async function createWorkbookArchiveVault(
    passphrase: string,
    options: WorkbookArchiveSessionOptions = {}
): Promise<WorkbookArchiveVaultCredentials> {
    validatePassphrase(passphrase);
    const provider = providerOf(options.cryptoProvider);
    const salt = provider.getRandomValues(new Uint8Array(SALT_BYTES));
    const key = await deriveKey(passphrase, salt, provider);
    const verifier = await encryptWithKey(key, VERIFIER, "vault-verifier", provider);
    return {
        format: VAULT_FORMAT,
        version: VAULT_VERSION,
        kdf: "PBKDF2-SHA-256",
        iterations: KDF_ITERATIONS,
        saltBase64: encode(salt),
        verifierIvBase64: encode(verifier.iv),
        verifierCiphertextBase64: encode(verifier.ciphertext)
    };
}

/**
 * Holds a non-extractable AES key only in this object while unlocked.
 * Call lock() on explicit user action and whenever the application session ends.
 */
export class WorkbookArchiveSession {
    private readonly provider: Crypto;
    private key: CryptoKey | null = null;
    private generation = 0;

    constructor(options: WorkbookArchiveSessionOptions = {}) {
        this.provider = providerOf(options.cryptoProvider);
    }

    get isUnlocked(): boolean {
        return this.key !== null;
    }

    async unlock(passphrase: string, credentials: WorkbookArchiveVaultCredentials): Promise<void> {
        validatePassphrase(passphrase);
        validateCredentials(credentials);
        const generation = this.generation;
        const key = await deriveKey(passphrase, decode(credentials.saltBase64), this.provider);
        let plaintext: Uint8Array;
        try {
            plaintext = await decryptWithKey(
                key,
                decode(credentials.verifierIvBase64),
                decode(credentials.verifierCiphertextBase64),
                "vault-verifier",
                this.provider
            );
        } catch {
            throw new Error("Vault authentication failed. Check the passphrase.");
        }
        if (plaintext.byteLength !== VERIFIER.byteLength ||
            plaintext.some((byte, index) => byte !== VERIFIER[index])) {
            throw new Error("Vault authentication failed. Check the passphrase.");
        }
        if (generation !== this.generation) {
            throw new Error("Vault unlock was cancelled because the session was locked.");
        }
        this.key = key;
    }

    lock(): void {
        this.generation += 1;
        this.key = null;
    }

    async encrypt(archiveId: string, plaintext: Uint8Array): Promise<WorkbookArchiveSessionCiphertext> {
        const key = this.requireKey();
        if (!archiveId || archiveId.length < 1) throw new Error("A non-empty archive ID is required.");
        const generation = this.generation;
        const encrypted = await encryptWithKey(key, plaintext, `archive:${archiveId}`, this.provider);
        if (generation !== this.generation || this.key !== key) {
            throw new Error("Archive operation was cancelled because the vault was locked.");
        }
        return {
            format: "mysticos-excel-session-record",
            version: 1,
            archiveId,
            ivBase64: encode(encrypted.iv),
            ciphertextBase64: encode(encrypted.ciphertext)
        };
    }

    async decrypt(record: WorkbookArchiveSessionCiphertext): Promise<Uint8Array> {
        const key = this.requireKey();
        if (!record || record.format !== "mysticos-excel-session-record" || record.version !== 1 ||
            typeof record.archiveId !== "string" || record.archiveId.length < 1) {
            throw new Error("Encrypted workbook record is malformed or unsupported.");
        }
        const iv = decode(record.ivBase64);
        const ciphertext = decode(record.ciphertextBase64);
        if (iv.byteLength !== IV_BYTES || ciphertext.byteLength < 16) {
            throw new Error("Encrypted workbook record has invalid cryptographic parameters.");
        }
        const generation = this.generation;
        let plaintext: Uint8Array;
        try {
            plaintext = await decryptWithKey(key, iv, ciphertext, `archive:${record.archiveId}`, this.provider);
        } catch {
            throw new Error("Workbook record authentication failed.");
        }
        if (generation !== this.generation || this.key !== key) {
            throw new Error("Archive operation was cancelled because the vault was locked.");
        }
        return plaintext;
    }

    private requireKey(): CryptoKey {
        if (!this.key) throw new Error("Excel Center vault is locked. Unlock it before accessing archives.");
        return this.key;
    }
}
