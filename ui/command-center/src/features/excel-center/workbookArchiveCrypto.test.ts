import { describe, expect, it } from "vitest";
import {
    decryptWorkbookArchive,
    encryptWorkbookArchive
} from "./workbookArchiveCrypto";

const PASSPHRASE = "correct-horse-battery-staple-2026";

describe("workbookArchiveCrypto", () => {
    it("round-trips the exact original payload bytes", async () => {
        const source = new Uint8Array([0, 1, 2, 3, 127, 128, 254, 255]);
        const envelope = await encryptWorkbookArchive(source, PASSPHRASE);
        const restored = await decryptWorkbookArchive(envelope, PASSPHRASE);

        expect(Array.from(restored)).toEqual(Array.from(source));
        expect(envelope.ciphertextBase64).not.toContain("AAECAw");
        expect(envelope.plaintextByteLength).toBe(source.byteLength);
    });

    it("rejects a wrong passphrase without returning plaintext", async () => {
        const envelope = await encryptWorkbookArchive(new Uint8Array([10, 20, 30]), PASSPHRASE);

        await expect(
            decryptWorkbookArchive(envelope, "a-different-long-passphrase")
        ).rejects.toThrow(/authentication failed/i);
    });

    it("rejects ciphertext tampering", async () => {
        const envelope = await encryptWorkbookArchive(new Uint8Array([4, 5, 6, 7]), PASSPHRASE);
        const ciphertext = atob(envelope.ciphertextBase64).split("");
        ciphertext[0] = String.fromCharCode(ciphertext[0].charCodeAt(0) ^ 1);
        const tampered = {
            ...envelope,
            ciphertextBase64: btoa(ciphertext.join(""))
        };

        await expect(decryptWorkbookArchive(tampered, PASSPHRASE))
            .rejects.toThrow(/authentication failed/i);
    });

    it("binds the archive identifier to authenticated additional data", async () => {
        const envelope = await encryptWorkbookArchive(new Uint8Array([8, 9]), PASSPHRASE);
        const altered = { ...envelope, archiveId: "different-archive-id-0001" };

        await expect(decryptWorkbookArchive(altered, PASSPHRASE))
            .rejects.toThrow(/authentication failed/i);
    });

    it("uses a fresh salt and nonce for every encryption", async () => {
        const payload = new Uint8Array([1, 2, 3]);
        const first = await encryptWorkbookArchive(payload, PASSPHRASE);
        const second = await encryptWorkbookArchive(payload, PASSPHRASE);

        expect(first.saltBase64).not.toBe(second.saltBase64);
        expect(first.ivBase64).not.toBe(second.ivBase64);
        expect(first.archiveId).not.toBe(second.archiveId);
    });

    it("rejects malformed envelopes and unsupported versions before decrypting", async () => {
        const envelope = await encryptWorkbookArchive(new Uint8Array([1]), PASSPHRASE);

        await expect(decryptWorkbookArchive({ ...envelope, schemaVersion: 99 }, PASSPHRASE))
            .rejects.toThrow(/malformed|unsupported/i);
        await expect(decryptWorkbookArchive({ ...envelope, saltBase64: "bad" }, PASSPHRASE))
            .rejects.toThrow(/malformed|cryptographic/i);
    });

    it("requires a non-trivial passphrase", async () => {
        await expect(encryptWorkbookArchive(new Uint8Array([1]), "short"))
            .rejects.toThrow(/at least 12 characters/i);
    });

    it("round-trips an empty payload", async () => {
        const envelope = await encryptWorkbookArchive(new Uint8Array(), PASSPHRASE);
        const restored = await decryptWorkbookArchive(envelope, PASSPHRASE);

        expect(restored.byteLength).toBe(0);
    });
});
