import { StrictMode, createElement } from "react";
import { fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ExperimentRunRecord } from "../research/ExperimentRunContracts";

const mocks = vi.hoisted(() => ({
  createRuntime: vi.fn(),
  listRuns: vi.fn(),
  close: vi.fn(),
  exportArchive: vi.fn(),
}));

vi.mock("../research/MysticNumberLabResearchRuntime", () => ({
  createMysticNumberLabResearchRuntime: mocks.createRuntime,
}));

vi.mock(
  "../../../application/mystic-number-lab/exportMysticNumberLabRunArchive",
  () => ({
    exportMysticNumberLabRunArchive: mocks.exportArchive,
  }),
);

import { MysticNumberLabRunArchiveFeature } from "./MysticNumberLabRunArchiveFeature";

const terminalRun = {
  runId: "archive-ui-run",
  experimentId: "regional-measurement",
  status: "completed",
  createdAt: "2026-11-30T03:00:00.000Z",
  dataset: {
    lotteryTypeId: "lotto",
    regionId: "north",
    drawCount: 120,
  },
  artifacts: [],
} as unknown as ExperimentRunRecord;

const activeRun = {
  ...terminalRun,
  runId: "archive-ui-active-run",
  status: "running",
} as unknown as ExperimentRunRecord;

describe("MysticNumberLabRunArchiveFeature", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.createRuntime.mockImplementation(() => ({
      listRuns: mocks.listRuns,
      close: mocks.close,
    }));
    mocks.listRuns.mockResolvedValue([terminalRun]);
    mocks.exportArchive.mockResolvedValue({
      fileName: "archive-ui-run.mnl-archive.json",
      method: "download",
      contentHash: "sha256:" + "a".repeat(64),
      byteLength: 128,
      readBackVerified: true,
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("uses the isolated Local/Dev database shared with the research workbench", () => {
    const { unmount } = render(createElement(MysticNumberLabRunArchiveFeature));
    expect(mocks.createRuntime).toHaveBeenCalledWith({
      executionMode: "local-dev",
      persistence: {
        databaseName: "mysticos-mystic-number-lab-research-local-dev",
      },
    });
    unmount();
  });

  it("keeps Production archive bound to the Production database", () => {
    vi.stubEnv("DEV", false);
    const { unmount } = render(createElement(MysticNumberLabRunArchiveFeature));
    expect(mocks.createRuntime).toHaveBeenCalledWith({
      executionMode: "production",
    });
    unmount();
  });

  it("creates a fresh Archive runtime when React replays effect cleanup", async () => {
    const instances = [];
    mocks.createRuntime.mockImplementation(() => {
      const instance = { closed: false };
      instances.push(instance);
      return {
        listRuns: () => {
          if (instance.closed) {
            return Promise.reject(new Error("Archive runtime is closed."));
          }
          return mocks.listRuns();
        },
        close: () => {
          instance.closed = true;
          mocks.close();
        },
      };
    });

    const { getByRole, getByText, unmount } = render(
      createElement(
        StrictMode,
        null,
        createElement(MysticNumberLabRunArchiveFeature),
      ),
    );
    expect(instances).toHaveLength(2);
    expect(instances[0].closed).toBe(true);
    expect(instances[1].closed).toBe(false);
    const archiveSummary = getByText(/Hồ sơ kỹ thuật · Lịch sử & Archive/i);
    expect(archiveSummary.closest("details")?.open).toBe(false);

    fireEvent.click(archiveSummary);
    await waitFor(() => expect(getByText("regional-measurement")).toBeTruthy());

    unmount();
    expect(instances[1].closed).toBe(true);
  });
  it("loads persisted run history and exports a terminal run through the application boundary", async () => {
    const { getByRole, getByText, unmount } = render(
      createElement(MysticNumberLabRunArchiveFeature),
    );

    expect(mocks.listRuns).not.toHaveBeenCalled();
    fireEvent.click(
      getByText(/Hồ sơ kỹ thuật · Lịch sử & Archive/i),
    );
    await waitFor(() => expect(getByText("regional-measurement")).toBeTruthy());
    expect(mocks.listRuns).toHaveBeenCalledWith({ limit: 50 });

    fireEvent.click(getByRole("button", { name: "Xuất verified archive" }));

    await waitFor(() =>
      expect(mocks.exportArchive).toHaveBeenCalledWith(
        expect.objectContaining({
          runId: terminalRun.runId,
        }),
      ),
    );
    await waitFor(() =>
      expect(
        getByText(/Read-back độc lập: PASS — bytes đọc lại khớp chính xác/i),
      ).toBeTruthy(),
    );
    await waitFor(() =>
      expect(getByText(/snapshot gốc vẫn được giữ nguyên/i)).toBeTruthy(),
    );

    unmount();
    expect(mocks.close).toHaveBeenCalledOnce();
  });

  it("keeps download fallback explicitly unverified in the archive notice", async () => {
    mocks.exportArchive.mockResolvedValueOnce({
      fileName: "archive-ui-run.mnl-archive.json",
      method: "download",
      contentHash: "sha256:" + "a".repeat(64),
      byteLength: 128,
      readBackVerified: false,
    });
    const { getByRole, getByText } = render(
      createElement(MysticNumberLabRunArchiveFeature),
    );

    fireEvent.click(
      getByText(/Hồ sơ kỹ thuật · Lịch sử & Archive/i),
    );
    await waitFor(() => expect(getByText("regional-measurement")).toBeTruthy());
    fireEvent.click(getByRole("button", { name: "Xuất verified archive" }));

    await waitFor(() =>
      expect(getByText(/Read-back độc lập: NOT VERIFIED/i)).toBeTruthy(),
    );
  });

  it("does not offer archive export for a non-terminal run", async () => {
    mocks.listRuns.mockResolvedValue([activeRun]);
    const { getByRole, getByText, queryByRole } = render(
      createElement(MysticNumberLabRunArchiveFeature),
    );

    fireEvent.click(
      getByText(/Hồ sơ kỹ thuật · Lịch sử & Archive/i),
    );
    await waitFor(() =>
      expect(getByText("archive-ui-active-run")).toBeTruthy(),
    );
    const exportButton = queryByRole("button", {
      name: /Chỉ xuất run đã kết thúc/i,
    }) as HTMLButtonElement | null;
    expect(exportButton).not.toBeNull();
    expect(exportButton!.disabled).toBe(true);
    expect(mocks.exportArchive).not.toHaveBeenCalled();
  });
});
