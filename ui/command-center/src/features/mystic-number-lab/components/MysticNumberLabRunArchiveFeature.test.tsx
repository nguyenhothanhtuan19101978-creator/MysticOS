import { createElement } from "react";
import { fireEvent, render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ExperimentRunRecord } from "../research/ExperimentRunContracts";

const mocks = vi.hoisted(() => ({
    listRuns: vi.fn(),
    close: vi.fn(),
    exportArchive: vi.fn()
}));

vi.mock("../research/MysticNumberLabResearchRuntime", () => ({
    createMysticNumberLabResearchRuntime: () => ({
        listRuns: mocks.listRuns,
        close: mocks.close
    })
}));

vi.mock("../../../application/mystic-number-lab/exportMysticNumberLabRunArchive", () => ({
    exportMysticNumberLabRunArchive: mocks.exportArchive
}));

import { MysticNumberLabRunArchiveFeature } from "./MysticNumberLabRunArchiveFeature";

const terminalRun = {
    runId: "archive-ui-run",
    experimentId: "regional-measurement",
    status: "completed",
    createdAt: "2026-11-30T03:00:00.000Z",
    dataset: {
        lotteryTypeId: "lotto",
        regionId: "north",
        drawCount: 120
    },
    artifacts: []
} as unknown as ExperimentRunRecord;

const activeRun = {
    ...terminalRun,
    runId: "archive-ui-active-run",
    status: "running"
} as unknown as ExperimentRunRecord;

describe("MysticNumberLabRunArchiveFeature", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mocks.listRuns.mockResolvedValue([terminalRun]);
        mocks.exportArchive.mockResolvedValue({
            fileName: "archive-ui-run.mnl-archive.json",
            method: "download",
            contentHash: "sha256:" + "a".repeat(64),
            byteLength: 128
        });
    });

    it("loads persisted run history and exports a terminal run through the application boundary", async () => {
        const { getByRole, getByText, unmount } = render(
            createElement(MysticNumberLabRunArchiveFeature)
        );

        expect(mocks.listRuns).not.toHaveBeenCalled();
        fireEvent.click(getByRole("button", { name: /Mystic Number Lab · Archive/i }));
        await waitFor(() => expect(getByText("regional-measurement")).toBeTruthy());
        expect(mocks.listRuns).toHaveBeenCalledWith({ limit: 50 });

        fireEvent.click(getByRole("button", { name: "Xuất verified archive" }));

        await waitFor(() => expect(mocks.exportArchive).toHaveBeenCalledWith(
            expect.objectContaining({
                runId: terminalRun.runId
            })
        ));
        await waitFor(() => expect(getByText(/snapshot gốc vẫn được giữ nguyên/i)).toBeTruthy());

        unmount();
        expect(mocks.close).toHaveBeenCalledOnce();
    });

    it("does not offer archive export for a non-terminal run", async () => {
        mocks.listRuns.mockResolvedValue([activeRun]);
        const { getByRole, getByText, queryByRole } = render(
            createElement(MysticNumberLabRunArchiveFeature)
        );

        fireEvent.click(getByRole("button", { name: /Mystic Number Lab · Archive/i }));
        await waitFor(() => expect(getByText("archive-ui-active-run")).toBeTruthy());
        const exportButton = queryByRole("button", { name: /Chỉ xuất run đã kết thúc/i }) as HTMLButtonElement | null;
        expect(exportButton).not.toBeNull();
        expect(exportButton!.disabled).toBe(true);
        expect(mocks.exportArchive).not.toHaveBeenCalled();
    });
});
