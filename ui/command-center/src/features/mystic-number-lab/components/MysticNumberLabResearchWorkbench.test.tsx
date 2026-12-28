import { StrictMode, createElement } from "react";
import { fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ExperimentRunRecord } from "../research/ExperimentRunContracts";
import type { ExperimentSnapshot } from "../research/ImmutableSnapshotStore";
import type { ResearchPipelineResult } from "../research/ResearchPipelineOrchestrator";
import type { MysticNumberLabResearchRuntime } from "../research/MysticNumberLabResearchRuntime";
import { MysticNumberLabResearchWorkbench } from "./MysticNumberLabResearchWorkbench";

const mocks = vi.hoisted(() => ({
  createRuntime: vi.fn(),
  listRuns: vi.fn(),
  listSnapshots: vi.fn(),
  execute: vi.fn(),
  createLocalDevRun: vi.fn(),
  close: vi.fn(),
}));

vi.mock("../research/MysticNumberLabResearchRuntime", () => ({
  createMysticNumberLabResearchRuntime: mocks.createRuntime,
}));

vi.mock("../research/LocalDevResearchComposition", () => ({
  createMysticNumberLabLocalDevRun: mocks.createLocalDevRun,
}));

const run = {
  schemaVersion: 1,
  runId: "persisted-run-1",
  experimentId: "regional-consensus-study",
  status: "running",
  createdAt: "2026-12-20T08:00:00.000Z",
  startedAt: "2026-12-20T08:01:00.000Z",
  dataset: {
    datasetVersion: "v1",
    lotteryTypeId: "lotto",
    regionId: "north",
    definitionVersion: "v1",
    drawCount: 80,
    contentHash: "sha256:" + "a".repeat(64),
  },
  codeVersion: { gitSha: "a".repeat(40), applicationVersion: "test" },
  runtime: {
    runtimeName: "test",
    runtimeVersion: "1",
    dependencyLockHash: "sha256:" + "b".repeat(64),
  },
  configuration: {
    window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 80 },
    methods: [{ methodId: "method", methodVersion: "1" }],
    nullModels: [],
    hypothesis: { hypothesisId: "h", hypothesisVersion: "1" },
  },
  artifacts: [],
} as ExperimentRunRecord;

const snapshot = {
  snapshotId: "persisted-run-1:p3",
  runId: run.runId,
  createdAt: "2026-12-20T08:02:00.000Z",
  contentHash: "sha256:" + "c".repeat(64),
  payload: { stage: "p3_measurement", observation: "persisted" },
} as ExperimentSnapshot;

const pipeline = {
  datasetId: "local-dev-dataset",
  datasetContentHash: run.dataset.contentHash,
  status: "partial",
  evidenceLevel: "raw_measurement",
  measurements: {
    csi: [
      {
        stationId: "station-local-dev",
        tierId: "special",
        result: {
          status: "provisional",
          score: 0.72,
          componentVector: {
            symbolicEntropy: {
              rawValue: 4.25,
              normalizedValue: 0.72,
              sampleSize: 16,
              methodId: "empirical-shannon-entropy",
              methodVersion: "1.0.0",
              normalization: "divide-by-log2-declared-alphabet-size",
              provenance: {},
            },
            graphTopology: {
              rawValue: 0.31,
              normalizedValue: 0.31,
              sampleSize: 16,
              methodId: "same-draw-undirected-weighted-cooccurrence",
              methodVersion: "1.0.0",
              normalization: "average-local-clustering-already-bounded-0-to-1",
              provenance: {},
            },
          },
          limitations: ["Descriptive-only test fixture."],
        },
      },
    ],
    tir: {
      status: "not_scored",
      methodId: "topological-information-resonance",
      methodVersion: "0.1.0",
      gatePassed: false,
      singleLensExcursion: false,
      unavailableLenses: ["information", "network", "dynamics"],
      configuration: {},
      limitations: ["Null calibration is not run in this fixture."],
    },
    hmm: [
      {
        stationId: "station-local-dev",
        tierId: "special",
        parameterSource: "externally-specified",
        parameterSetId: "external-hmm-special",
        parameterSetVersion: "1.0.0",
        inference: {
          observationCount: 16,
          stateCount: 2,
          logLikelihood: -31.5,
        },
        decoding: { statePath: [0, 1], pathLogProbability: -32.1 },
      },
    ],
    limitations: ["Synthetic Local/Dev result."],
  },
  validation: { null: null, walkForward: null, conformal: null },
  blockingQuarantineIds: [],
  limitations: ["This fixture is not Production evidence."],
} as unknown as ResearchPipelineResult;

const execution = {
  run,
  pipeline,
  snapshots: [snapshot],
  error: null,
};

describe("MysticNumberLabResearchWorkbench", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.createRuntime.mockImplementation(
      () =>
        ({
          listRuns: mocks.listRuns,
          listSnapshots: mocks.listSnapshots,
          execute: mocks.execute,
          close: mocks.close,
        }) as unknown as MysticNumberLabResearchRuntime,
    );
    mocks.listRuns.mockResolvedValue([run]);
    mocks.listSnapshots.mockResolvedValue([snapshot]);
    mocks.execute.mockResolvedValue(execution);
    mocks.createLocalDevRun.mockResolvedValue({
      input: { runId: "local-dev-run-input" },
      dataset: {},
      adapters: {},
    });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          sourceMode: "DEMO",
          snapshot: null,
          collectorStatus: null,
        }),
      }),
    );
  });

  it("opens the workbench as a full-screen accessible workspace and closes with Escape", () => {
    const originalOverflow = document.body.style.overflow;
    const { getByRole, queryByRole } = render(
      createElement(MysticNumberLabResearchWorkbench),
    );
    const launcher = getByRole("button", { name: /Mystic Number Lab/ });

    fireEvent.click(launcher);

    const dialog = getByRole("dialog", {
      name: "Mystic Number Lab",
    }) as HTMLElement;
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(dialog.style.position).toBe("fixed");
    expect(dialog.style.inset).toBe("0px");
    expect(dialog.style.width).toBe("100vw");
    expect(dialog.style.height).toBe("100dvh");
    expect(dialog.style.display).toBe("flex");
    expect(document.body.style.overflow).toBe("hidden");
    const closeButton = getByRole("button", { name: "Đóng" });
    expect(document.activeElement).toBe(closeButton);

    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).not.toBe(closeButton);

    fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(closeButton);

    fireEvent.keyDown(document, { key: "Escape" });

    expect(queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).toBe(originalOverflow);
    expect(document.activeElement).toBe(launcher);

    fireEvent.click(launcher);
    expect(getByRole("dialog")).toBeTruthy();
    fireEvent.click(getByRole("button", { name: "Đóng" }));
    expect(queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).toBe(originalOverflow);
    expect(document.activeElement).toBe(launcher);
  });

  it("creates a fresh runtime when React replays the effect lifecycle", async () => {
    vi.stubEnv("DEV", true);
    const instances: Array<{ closed: boolean }> = [];
    mocks.createRuntime.mockImplementation(() => {
      const instance = { closed: false };
      instances.push(instance);
      const assertOpen = () => {
        if (instance.closed) {
          throw new Error("Mystic Number Lab research runtime is closed.");
        }
      };
      return {
        listRuns: () => {
          assertOpen();
          return mocks.listRuns();
        },
        listSnapshots: (runId: string) => {
          assertOpen();
          return mocks.listSnapshots(runId);
        },
        execute: (
          ...args: Parameters<MysticNumberLabResearchRuntime["execute"]>
        ) => {
          assertOpen();
          return mocks.execute(...args);
        },
        close: () => {
          instance.closed = true;
          mocks.close();
        },
      } as unknown as MysticNumberLabResearchRuntime;
    });

    const { getByRole, unmount } = render(
      createElement(
        StrictMode,
        null,
        createElement(MysticNumberLabResearchWorkbench),
      ),
    );
    fireEvent.click(getByRole("button", { name: /Mystic Number Lab/ }));
    const localRun = getByRole("button", {
      name: "Run Local/Dev · Demo fixture",
    });
    await waitFor(() =>
      expect((localRun as HTMLButtonElement).disabled).toBe(false),
    );
    fireEvent.click(localRun);

    await waitFor(() => expect(mocks.execute).toHaveBeenCalledOnce());
    expect(mocks.createLocalDevRun).toHaveBeenCalledOnce();
    expect(instances).toHaveLength(2);
    expect(instances[0]?.closed).toBe(true);
    expect(instances[1]?.closed).toBe(false);

    unmount();
    expect(instances[1]?.closed).toBe(true);
  });
  it("runs the Local/Dev composition independently of Production preflight", async () => {
    const { getByRole, getByText, getAllByRole, getAllByText, unmount } =
      render(createElement(MysticNumberLabResearchWorkbench));

    expect(getByRole("button", { name: /LOCAL\/DEV/ })).toBeTruthy();
    fireEvent.click(getByRole("button", { name: /Mystic Number Lab/ }));
    expect(
      getByText(/Local\/Dev chạy bộ consensus fixture tổng hợp/),
    ).toBeTruthy();
    expect(() => getByRole("button", { name: "Run production" })).toThrow();

    const localRun = getByRole("button", {
      name: "Run Local/Dev · Demo fixture",
    });
    await waitFor(() =>
      expect((localRun as HTMLButtonElement).disabled).toBe(false),
    );
    fireEvent.click(localRun);

    await waitFor(() => expect(mocks.createLocalDevRun).toHaveBeenCalledOnce());
    await waitFor(() => expect(mocks.execute).toHaveBeenCalledOnce());
    expect(getByText("Nguồn run nghiên cứu đang chọn")).toBeTruthy();
    expect(getByText("XSMB · 4 hạng mục số tham chiếu")).toBeTruthy();
    expect(
      getByRole("region", {
        name: "Kinh Dịch · tham chiếu theo hệ quy chiếu 64 quẻ",
      }),
    ).toBeTruthy();
    expect(
      getAllByRole("columnheader", { name: "Số đề xuất" }).length,
    ).toBeGreaterThan(4);
    expect(
      getAllByRole("columnheader", { name: "Chỉ số phân tích" }).length,
    ).toBeGreaterThan(4);
    expect(getByText(/Run hiện tại không thuộc scope XSMB/)).toBeTruthy();
    expect(getByText("Độ hỗn loạn Shannon (SE) · Giải đặc biệt")).toBeTruthy();
    expect(
      getByText("Đồ thị đồng xuất hiện (CoG) · Giải đặc biệt"),
    ).toBeTruthy();
    expect(
      getByText("Chỉ số cấu trúc tổng hợp (CSI v1) · Giải đặc biệt"),
    ).toBeTruthy();
    expect(
      getAllByText("Cộng hưởng thông tin tô-pô (TIR v0)").length > 0,
    ).toBeTruthy();
    expect(
      getByText("Mô hình Markov ẩn phân loại (HMM) · Giải đặc biệt"),
    ).toBeTruthy();
    expect(
      getAllByText("Kiểm định mô hình rỗng (Null-model)").length > 0,
    ).toBeTruthy();
    expect(
      getAllByText("Kiểm định cuốn chiếu (Walk-forward)").length > 0,
    ).toBeTruthy();
    expect(getAllByText("Kiểm định Conformal").length > 0).toBeTruthy();
    expect(getByText("4,250 bit")).toBeTruthy();
    expect(getByText("0,310")).toBeTruthy();
    expect(getByText("0,720 / 1,000 · Tạm thời")).toBeTruthy();
    expect(getByText("Chưa chấm điểm")).toBeTruthy();
    expect(getByText("16 quan sát · 2 trạng thái ẩn")).toBeTruthy();
    expect(getByText(/tham số được cung cấp từ bên ngoài/)).toBeTruthy();

    const resultsTables = getAllByRole("table");
    const resultsTable = resultsTables[resultsTables.length - 1];
    const proposedValues = Array.from(
      resultsTable.querySelectorAll("tbody tr td:nth-child(2)"),
      (cell) => cell.textContent?.trim() ?? "",
    );
    expect(proposedValues).toContain("CHỜ XSMB LIVE");
    expect(proposedValues).toContain("—");
    expect(proposedValues).not.toContain("Chưa phát hành dự báo");
    expect(proposedValues.every((value) => !value.includes("."))).toBe(true);

    expect(
      getByText(
        /Research fixture: 16 kỳ tổng hợp chỉ phục vụ Local\/Dev workflow/,
      ),
    ).toBeTruthy();

    fireEvent.click(getByRole("button", { name: "Tiến trình" }));
    expect(getByText("regional-consensus-study")).toBeTruthy();

    unmount();
    await waitFor(() => expect(mocks.close).toHaveBeenCalledOnce());
  });

  it("shows real XSMB collector date, count, retry state and waiting condition in progress", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          sourceMode: "LOCAL",
          snapshot: {
            schemaVersion: 1,
            source: "LIVE",
            sourceUrl: "https://api.xosovnm.net/api/live/today?region=mien-bac",
            resultCount: 27,
            drawDate: "2026-12-27",
            fetchedAt: "2026-12-27T22:46:18.068Z",
            contentHash: "sha256:" + "d".repeat(64),
            provider: "XoSoVN",
            results: {},
          },
          collectorStatus: {
            status: "retrying",
            attempt: 2,
            maxAttempts: 5,
            lastAttemptAt: "2026-12-28T06:05:00.000Z",
            error: "Chưa có kết quả kỳ hiện tại.",
          },
        }),
      }),
    );
    const { getByRole, getByText, unmount } = render(
      createElement(MysticNumberLabResearchWorkbench),
    );
    fireEvent.click(getByRole("button", { name: /Mystic Number Lab/ }));
    fireEvent.click(getByRole("button", { name: "Tiến trình" }));

    const collectorProgress = getByRole("region", {
      name: "Trạng thái collector XSMB",
    });
    await waitFor(() =>
      expect(collectorProgress.textContent).toContain("Nguồn hiện tại: LOCAL"),
    );
    expect(collectorProgress.textContent).toContain(
      "Ngày dữ liệu: 2026-12-27 · 27/27 kết quả",
    );
    expect(collectorProgress.textContent).toContain("Lần 2/5");
    expect(collectorProgress.textContent).toContain(
      "Trạng thái collector: Đang retry",
    );
    expect(collectorProgress.textContent).toMatch(/Đang chờ dữ liệu XSMB ngày/);
    expect(getByText("Đang chạy")).toBeTruthy();

    unmount();
    await waitFor(() => expect(mocks.close).toHaveBeenCalledOnce());
  });

  it("keeps Production execution locked when caller attempts to inject preflight facts", async () => {
    vi.stubEnv("DEV", false);
    const onRunProduction = vi.fn();
    const ForgedWorkbench = MysticNumberLabResearchWorkbench as unknown as (
      props: Record<string, unknown>,
    ) => ReturnType<typeof MysticNumberLabResearchWorkbench>;
    const forgedProps = {
      preflightEvidence: {
        consensusDatasetAvailable: true,
        consensusProvenanceVerified: true,
        reviewedHmmRegistryAvailable: true,
        approvedP4PreregistrationAvailable: true,
        sourceBoundP4RegistryAvailable: true,
        completeFiveRoleAdapterManifestAvailable: true,
        productionExecutionCompositionAvailable: true,
      },
      onRunProduction,
    };
    const { getByRole, getByText, queryByText, unmount } = render(
      createElement(ForgedWorkbench, forgedProps),
    );

    fireEvent.click(getByRole("button", { name: /Mystic Number Lab/ }));
    expect(
      getByRole("status", { name: "Production preflight incomplete" }),
    ).toBeTruthy();
    expect(getByText("INCOMPLETE · 7 item(s)")).toBeTruthy();
    expect(queryByText("READY")).toBeNull();

    const productionRun = getByRole("button", {
      name: "Run production",
    }) as HTMLButtonElement;
    expect(productionRun.disabled).toBe(true);
    fireEvent.click(productionRun);
    expect(onRunProduction).not.toHaveBeenCalled();
    expect(mocks.execute).not.toHaveBeenCalled();

    unmount();
    await waitFor(() => expect(mocks.close).toHaveBeenCalledOnce());
  });

  it("provides Layered Ensemble as a separate research-only Workbench tab", async () => {
    const { getByRole, getByText, unmount } = render(
      createElement(MysticNumberLabResearchWorkbench),
    );

    fireEvent.click(getByRole("button", { name: /Mystic Number Lab/ }));
    fireEvent.click(getByRole("button", { name: "Layered Ensemble" }));

    expect(
      getByRole("region", { name: "Layered Ensemble Pipeline" }),
    ).toBeTruthy();
    expect(getByText("NGHIÊN CỨU / CHƯA QUA KIỂM ĐỊNH P4")).toBeTruthy();

    unmount();
    await waitFor(() => expect(mocks.close).toHaveBeenCalledOnce());
  });

  it("shows progress, persisted snapshots and history from the runtime", async () => {
    const { getAllByText, getByRole, getByText, unmount } = render(
      createElement(MysticNumberLabResearchWorkbench),
    );

    fireEvent.click(getByRole("button", { name: /Mystic Number Lab/ }));
    await waitFor(() =>
      expect(mocks.listSnapshots).toHaveBeenCalledWith(run.runId),
    );

    fireEvent.click(getByRole("button", { name: "Tiến trình" }));
    expect(getByText("Đang chạy")).toBeTruthy();

    fireEvent.click(getByRole("button", { name: "Kết quả" }));
    const dossierSummary = getByText(
      /Hồ sơ kỹ thuật · Dataset, snapshot, SHA-256, JSON và lịch sử/i,
    );
    expect(dossierSummary.closest("details")?.open).toBe(false);
    fireEvent.click(dossierSummary);
    await waitFor(() => expect(getByText(snapshot.snapshotId)).toBeTruthy());
    expect(getByText(new RegExp(snapshot.contentHash))).toBeTruthy();
    expect(getAllByText(run.experimentId).length).toBeGreaterThan(0);

    unmount();
    await waitFor(() => expect(mocks.close).toHaveBeenCalledOnce());
  });
});
