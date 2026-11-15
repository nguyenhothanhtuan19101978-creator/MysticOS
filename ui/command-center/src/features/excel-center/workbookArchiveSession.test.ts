import { beforeEach, describe, expect, it } from "vitest";
import {
    createWorkbookArchiveVault,
    WorkbookArchiveSession
} from "./workbookArchiveSession";

const PASSPHRASE = "correct horse battery staple";

describe("WorkbookArchiveSession", () => {
    let credentials: Awaited<ReturnType<typeof createWorkbookArchiveVault>>;

    beforeEach(async () => {
        credentials = await createWorkbookArchiveVault(PASSPHRASE);
    });

    it("starts locked and requires an explicit unlock", async () => {
        const session = new WorkbookArchiveSession();
        expect(session.isUnlocked).toBe(false);
        await expect(session.encrypt("archive-1", new Uint8Array([1]))).rejects.toThrow(/vault is locked/i);
    });

    it("unlocks once and encrypts/decrypts records without retaining the passphrase", async () => {
        const session = new WorkbookArchiveSession();
        await session.unlock(PASSPHRASE, credentials);
        expect(session.isUnlocked).toBe(true);
        const original = new Uint8Array([0, 1, 2, 255, 10]);
        const encrypted = await session.encrypt("archive-1", original);
        expect(encrypted).not.toHaveProperty("passphrase");
        expect(await session.decrypt(encrypted)).toEqual(original);
    });

    it("rejects an incorrect passphrase and remains locked", async () => {
        const session = new WorkbookArchiveSession();
        await expect(session.unlock("incorrect horse battery staple", credentials))
            .rejects.toThrow(/authentication failed/i);
        expect(session.isUnlocked).toBe(false);
    });

    it("locks manually and denies subsequent archive operations", async () => {
        const session = new WorkbookArchiveSession();
        await session.unlock(PASSPHRASE, credentials);
        session.lock();
        expect(session.isUnlocked).toBe(false);
        await expect(session.decrypt({
            format: "mysticos-excel-session-record",
            version: 1,
            archiveId: "archive-1",
            ivBase64: "AAAAAAAAAAAAAAAA",
            ciphertextBase64: "AAAAAAAAAAAAAAAAAAAAAA=="
        })).rejects.toThrow(/vault is locked/i);
    });

    it("uses a fresh nonce for each record and binds ciphertext to archive identity", async () => {
        const session = new WorkbookArchiveSession();
        await session.unlock(PASSPHRASE, credentials);
        const bytes = new Uint8Array([4, 5, 6]);
        const first = await session.encrypt("archive-1", bytes);
        const second = await session.encrypt("archive-1", bytes);
        expect(first.ivBase64).not.toBe(second.ivBase64);
        await expect(session.decrypt({ ...first, archiveId: "archive-2" }))
            .rejects.toThrow(/authentication failed/i);
    });

    it("rejects malformed vault metadata", async () => {
        const session = new WorkbookArchiveSession();
        await expect(session.unlock(PASSPHRASE, {
            ...credentials,
            version: 99 as 1
        })).rejects.toThrow(/unsupported or malformed/i);
    });
});
