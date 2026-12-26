import JSZip from "jszip";
import { afterEach, describe, expect, it, vi } from "vitest";

import { saveFile, saveFilesAsZip } from "./UniversalFileSave";

const originalCreateObjectURL = URL.createObjectURL;
const originalRevokeObjectURL = URL.revokeObjectURL;

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
});

describe("Universal MysticOS file save", () => {
    it("uses the browser save picker for any registered file type", async () => {
        const write = vi.fn().mockResolvedValue(undefined);
        const close = vi.fn().mockResolvedValue(undefined);
        const createWritable = vi.fn().mockResolvedValue({ write, close });
        const getFile = vi.fn(async () => {
            expect(close).toHaveBeenCalledOnce();
            return new Blob(["hello"]);
        });
        const picker = vi.fn().mockResolvedValue({ createWritable, getFile });
        vi.stubGlobal("showSaveFilePicker", picker);

        const blob = new Blob(["hello"], { type: "text/plain" });
        const result = await saveFile({
            blob,
            fileName: "notes.txt",
            mimeType: "text/plain",
            description: "Text document"
        });

        expect(picker).toHaveBeenCalledWith({
            suggestedName: "notes.txt",
            types: [{
                description: "Text document",
                accept: { "text/plain": [".txt"] }
            }]
        });
        expect(write).toHaveBeenCalledWith(blob);
        expect(close).toHaveBeenCalledOnce();
        expect(getFile).toHaveBeenCalledOnce();
        expect(result).toEqual({
            method: "picker",
            fileName: "notes.txt",
            readBackVerified: true
        });
    });

    it("does not verify a picker write when the read-back bytes differ", async () => {
        const write = vi.fn().mockResolvedValue(undefined);
        const close = vi.fn().mockResolvedValue(undefined);
        const createWritable = vi.fn().mockResolvedValue({ write, close });
        const getFile = vi.fn().mockResolvedValue(new Blob(["tampered"]));
        vi.stubGlobal("showSaveFilePicker", vi.fn().mockResolvedValue({ createWritable, getFile }));

        const result = await saveFile({
            blob: new Blob(["expected"]),
            fileName: "verified.txt",
            mimeType: "text/plain"
        });

        expect(close).toHaveBeenCalledOnce();
        expect(getFile).toHaveBeenCalledOnce();
        expect(result).toEqual({
            method: "picker",
            fileName: "verified.txt",
            readBackVerified: false
        });
    });

    it("falls back to a browser download when the picker is unavailable", async () => {
        const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
        URL.createObjectURL = vi.fn().mockReturnValue("blob:test");
        URL.revokeObjectURL = vi.fn();

        const result = await saveFile({
            blob: new Blob(["{}"], { type: "application/json" }),
            fileName: "data.json",
            mimeType: "application/json"
        });

        expect(click).toHaveBeenCalledOnce();
        expect(result).toEqual({
            method: "download",
            fileName: "data.json",
            readBackVerified: false
        });
        expect(URL.createObjectURL).toHaveBeenCalledOnce();
    });

    it("does not trigger a fallback download when the user cancels the picker", async () => {
        const picker = vi.fn().mockRejectedValue(
            new DOMException("User cancelled", "AbortError")
        );
        vi.stubGlobal("showSaveFilePicker", picker);
        URL.createObjectURL = vi.fn();

        await expect(saveFile({
            blob: new Blob(["x"]),
            fileName: "cancel.txt",
            mimeType: "text/plain"
        })).rejects.toMatchObject({ name: "AbortError" });

        expect(URL.createObjectURL).not.toHaveBeenCalled();
    });

    it("packages multiple files into one ZIP and disambiguates duplicate names", async () => {
        let savedBlob: Blob | undefined;
        const picker = vi.fn().mockImplementation(async () => ({
            createWritable: async () => ({
                write: async (blob: Blob) => { savedBlob = blob; },
                close: async () => undefined
            })
        }));
        vi.stubGlobal("showSaveFilePicker", picker);

        await saveFilesAsZip([
            {
                blob: new Blob(["first"]),
                fileName: "report.txt",
                mimeType: "text/plain"
            },
            {
                blob: new Blob(["second"]),
                fileName: "report.txt",
                mimeType: "text/plain"
            },
            {
                blob: new Blob(["payload"]),
                fileName: "../data.json",
                mimeType: "application/json"
            }
        ], "Batch");

        expect(savedBlob).toBeInstanceOf(Blob);
        const archive = await JSZip.loadAsync(await savedBlob!.arrayBuffer());
        expect(Object.keys(archive.files).filter(name => !archive.files[name].dir).sort()).toEqual([
            "data.json",
            "report (2).txt",
            "report.txt"
        ]);
        expect(await archive.file("report.txt")!.async("string")).toBe("first");
        expect(await archive.file("report (2).txt")!.async("string")).toBe("second");
    });

    it("rejects an empty batch instead of producing an empty archive", async () => {
        await expect(saveFilesAsZip([])).rejects.toThrow(
            "Select at least one file to save."
        );
    });
});
