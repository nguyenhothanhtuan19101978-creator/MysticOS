const ENVELOPE_FORMAT = "mysticos-excel-archive";
const ENVELOPE_VERSION = 1;
const KDF_ITERATIONS = 600_000;
const SALT_LENGTH_BYTES = 16;
const IV_LENGTH_BYTES = 12;
const AES_KEY_LENGTH_BITS = 256;
const MIN_PASSPHRASE_LENGTH = 12;
const MAX_CIPHERTEXT_BYTES = 256 * 1024 * 1024;

export interface EncryptedWorkbookArchiveEnvelope {
    readonly format: typeof ENVELOPE_FORMAT;
    readonly schemaVersion: typeof ENVELOPE_VERSION;
    readonly archiveId: string;
    readonly cipher: "AES-256-GCM";
    readonly kdf: "PBKDF2-SHA-256";
    readonly iterations: typeof KDF_ITERATIONS;
    readonly saltBase64: string;
    readonly ivBase64: string;
    readonly plaintextByteLength: number;
    readonly ciphertextBase64: string;
}

export interface WorkbookArchiveCryptoOptions {
    readonly cryptoProvider?: Crypto;
    readonly createArchiveId?: () => string;
}

function getCrypto(provider?: Crypto): Crypto {
    const value = provider ?? globalThis.crypto;
    if (!value?.subtle || typeof value.getRandomValues !== "function") {
        throw new Error("Web Crypto is unavailable; encrypted workbook storage is disabled.");
    }
    return value;
}

function copyToArrayBuffer(bytes: Uint8Array): ArrayBuffer {
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    return copy.buffer;
}

function randomBytes(provider: Crypto, length: number): Uint8Array {
    return provider.getRandomValues(new Uint8Array(length));
}

function encodeBase64(bytes: Uint8Array): string {
    let binary = "";
    const chunkSize = 0x8000;
    for (let offset = 0; offset < bytes.length; offset += chunkSize) {
        const chunk = bytes.subarray(offset, Math.min(offset + chunkSize, bytes.length));
        binary += String.fromCharCode(...chunk);
    }
    return btoa(binary);
}

function decodeBase64(value: string): Uint8Array {
    if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value)) {
        throw new Error("Encrypted workbook archive contains malformed base64 data.");
    }
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
        bytes[index] = binary.charCodeAt(index);
    }
    return bytes;
}

function createAdditionalData(archiveId: string): ArrayBuffer {
    return copyToArrayBuffer(new TextEncoder().encode(
        JSON.stringify({ format: ENVELOPE_FORMAT, schemaVersion: ENVELOPE_VERSION, archiveId })
    ));
}

async function deriveAesKey(
    passphrase: string,
    salt: Uint8Array,
    provider: Crypto,
    usages: KeyUsage[]
): Promise<CryptoKey> {
    const material = await provider.subtle.importKey(
        "raw",
        copyToArrayBuffer(new TextEncoder().encode(passphrase)),
        "PBKDF2",
        false,
        ["deriveKey"]
    );
    return provider.subtle.deriveKey(
        {
            name: "PBKDF2",
            hash: "SHA-256",
            salt: copyToArrayBuffer(salt),
            iterations: KDF_ITERATIONS
        },
        material,
        { name: "AES-GCM", length: AES_KEY_LENGTH_BITS },
        false,
        usages
    );
}

function validatePassphrase(passphrase: string): void {
    if (typeof passphrase !== "string" || passphrase.length < MIN_PASSPHRASE_LENGTH) {
        throw new Error(`Use a unique passphrase of at least ${MIN_PASSPHRASE_LENGTH} characters.`);
    }
}

function validateEnvelope(value: unknown): asserts value is EncryptedWorkbookArchiveEnvelope {
    if (value === null || typeof value !== "object") {
        throw new Error("Encrypted workbook archive envelope is invalid.");
    }
    const envelope = value as Record<string, unknown>;
    if (
        envelope.format !== ENVELOPE_FORMAT ||
        envelope.schemaVersion !== ENVELOPE_VERSION ||
        typeof envelope.archiveId !== "string" ||
        envelope.archiveId.length < 16 ||
        envelope.cipher !== "AES-256-GCM" ||
        envelope.kdf !== "PBKDF2-SHA-256" ||
        envelope.iterations !== KDF_ITERATIONS ||
        typeof envelope.saltBase64 !== "string" ||
        typeof envelope.ivBase64 !== "string" ||
        typeof envelope.ciphertextBase64 !== "string" ||
        typeof envelope.plaintextByteLength !== "number" ||
        !Number.isSafeInteger(envelope.plaintextByteLength) ||
        envelope.plaintextByteLength < 0 ||
        envelope.plaintextByteLength > MAX_CIPHERTEXT_BYTES
    ) {
        throw new Error("Encrypted workbook archive envelope is malformed or uses an unsupported version.");
    }

    const salt = decodeBase64(envelope.saltBase64);
    const iv = decodeBase64(envelope.ivBase64);
    const ciphertext = decodeBase64(envelope.ciphertextBase64);
    if (salt.byteLength !== SALT_LENGTH_BYTES || iv.byteLength !== IV_LENGTH_BYTES) {
        throw new Error("Encrypted workbook archive has invalid cryptographic parameters.");
    }
    if (ciphertext.byteLength < 16 || ciphertext.byteLength > MAX_CIPHERTEXT_BYTES + 16) {
        throw new Error("Encrypted workbook archive ciphertext length is invalid.");
    }
}

function createArchiveId(provider: Crypto): string {
    if (typeof provider.randomUUID === "function") return provider.randomUUID();
    return encodeBase64(randomBytes(provider, 24)).replace(/[+/=]/g, "");
}

/**
 * Encrypt opaque workbook payload bytes before persistence or network transfer.
 * Callers should include original XLSX bytes and any normalized worksheet data
 * in the payload; this module intentionally does not interpret workbook data.
 */
export async function encryptWorkbookArchive(
    plaintext: Uint8Array,
    passphrase: string,
    options: WorkbookArchiveCryptoOptions = {}
): Promise<EncryptedWorkbookArchiveEnvelope> {
    validatePassphrase(passphrase);
    if (!(plaintext instanceof Uint8Array)) {
        throw new Error("Workbook archive payload must be a Uint8Array.");
    }
    if (plaintext.byteLength > MAX_CIPHERTEXT_BYTES) {
        throw new Error("Workbook archive payload exceeds the supported encrypted archive size.");
    }

    const provider = getCrypto(options.cryptoProvider);
    const salt = randomBytes(provider, SALT_LENGTH_BYTES);
    const iv = randomBytes(provider, IV_LENGTH_BYTES);
    const archiveId = options.createArchiveId?.() ?? createArchiveId(provider);
    if (typeof archiveId !== "string" || archiveId.length < 16) {
        throw new Error("A secure opaque archive identifier could not be generated.");
    }

    const key = await deriveAesKey(passphrase, salt, provider, ["encrypt"]);
    const ciphertext = await provider.subtle.encrypt(
        {
            name: "AES-GCM",
            iv: copyToArrayBuffer(iv),
            additionalData: createAdditionalData(archiveId),
            tagLength: 128
        },
        key,
        copyToArrayBuffer(plaintext)
    );

    return {
        format: ENVELOPE_FORMAT,
        schemaVersion: ENVELOPE_VERSION,
        archiveId,
        cipher: "AES-256-GCM",
        kdf: "PBKDF2-SHA-256",
        iterations: KDF_ITERATIONS,
        saltBase64: encodeBase64(salt),
        ivBase64: encodeBase64(iv),
        plaintextByteLength: plaintext.byteLength,
        ciphertextBase64: encodeBase64(new Uint8Array(ciphertext))
    };
}

/** Decrypt and authenticate an archive; wrong passphrases or tampering fail closed. */
export async function decryptWorkbookArchive(
    envelopeValue: unknown,
    passphrase: string,
    options: Pick<WorkbookArchiveCryptoOptions, "cryptoProvider"> = {}
): Promise<Uint8Array> {
    validatePassphrase(passphrase);
    validateEnvelope(envelopeValue);
    const envelope = envelopeValue;
    const provider = getCrypto(options.cryptoProvider);
    const salt = decodeBase64(envelope.saltBase64);
    const iv = decodeBase64(envelope.ivBase64);
    const ciphertext = decodeBase64(envelope.ciphertextBase64);
    const key = await deriveAesKey(passphrase, salt, provider, ["decrypt"]);

    try {
        const plaintext = await provider.subtle.decrypt(
            {
                name: "AES-GCM",
                iv: copyToArrayBuffer(iv),
                additionalData: createAdditionalData(envelope.archiveId),
                tagLength: 128
            },
            key,
            copyToArrayBuffer(ciphertext)
        );
        const bytes = new Uint8Array(plaintext);
        if (bytes.byteLength !== envelope.plaintextByteLength) {
            throw new Error("Decrypted workbook archive length does not match its authenticated envelope.");
        }
        return bytes;
    } catch {
        throw new Error("Workbook archive authentication failed. Check the passphrase and archive integrity.");
    }
}
