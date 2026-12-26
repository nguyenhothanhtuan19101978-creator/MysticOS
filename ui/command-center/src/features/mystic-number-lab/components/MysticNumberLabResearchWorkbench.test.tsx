import { StrictMode, createElement } from "react";
import { fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ExperimentRunRecord } from "../research/ExperimentRunContracts";
import type { ExperimentSnapshot } from "../research/ImmutableSnapshotStore";
import type { MysticNumberLabResearchRuntime } from "../research/MysticNumberLabResearchRuntime";
import {
  MysticNumberLabResearchWorkbench,
  type MysticNumberLabResearchWorkbenchProps,
} from "./MysticNumberLabResearchWorkbench";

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

const execution = {
  run,
  pipeline: null,
  snapshots: [snapshot],
  error: null,
};

const completePreflight: NonNullable<
  MysticNumberLabResearchWorkbenchProps["preflightEvidence"]
> = {
  consensusDatasetAvailable: true,
  consensusProvenanceVerified: true,
  reviewedHmmRegistryAvailable: true,
  approvedP4PreregistrationAvailable: true,
  sourceBoundP4RegistryAvailable: true,
  completeFiveRoleAdapterManifestAvailable: true,
  productionExecutionCompositionAvailable: true,
};

describe("MysticNumberLabResearchWorkbench", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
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
    fireEvent.click(
      getByRole("button", { name: "Mystic Number Lab · Research" }),
    );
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
    const { getByRole, getByText, unmount } = render(
      createElement(MysticNumberLabResearchWorkbench),
    );

    fireEvent.click(
      getByRole("button", { name: "Mystic Number Lab · Research" }),
    );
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
    fireEvent.click(getByRole("button", { name: "Tiến trình" }));
    expect(getByText("regional-consensus-study")).toBeTruthy();

    unmount();
    await waitFor(() => expect(mocks.close).toHaveBeenCalledOnce());
  });

  it("preserves the host Production preflight and execution callback contract", async () => {
    vi.stubEnv("DEV", false);
    const onRunProduction = vi.fn(async (runtime: { execute: unknown }) => {
      expect(typeof runtime.execute).toBe("function");
      return execution;
    });
    const props: MysticNumberLabResearchWorkbenchProps = {
      preflightEvidence: completePreflight,
      onRunProduction,
    };
    const { getByRole, getByText, unmount } = render(
      createElement(MysticNumberLabResearchWorkbench, props),
    );

    fireEvent.click(
      getByRole("button", { name: "Mystic Number Lab · Research" }),
    );
    expect(getByText("READY")).toBeTruthy();
    const productionRun = getByRole("button", { name: "Run production" });
    await waitFor(() =>
      expect((productionRun as HTMLButtonElement).disabled).toBe(false),
    );
    fireEvent.click(productionRun);

    await waitFor(() => expect(onRunProduction).toHaveBeenCalledOnce());
    expect(getByText("regional-consensus-study")).toBeTruthy();

    unmount();
    await waitFor(() => expect(mocks.close).toHaveBeenCalledOnce());
  });

  it("shows progress, persisted snapshots and history from the runtime", async () => {
    const { getByRole, getByText, unmount } = render(
      createElement(MysticNumberLabResearchWorkbench),
    );

    fireEvent.click(
      getByRole("button", { name: "Mystic Number Lab · Research" }),
    );
    await waitFor(() =>
      expect(mocks.listSnapshots).toHaveBeenCalledWith(run.runId),
    );

    fireEvent.click(getByRole("button", { name: "Tiến trình" }));
    expect(getByText("Đang chạy")).toBeTruthy();

    fireEvent.click(getByRole("button", { name: "Kết quả" }));
    await waitFor(() => expect(getByText(snapshot.snapshotId)).toBeTruthy());
    expect(getByText(new RegExp(snapshot.contentHash))).toBeTruthy();

    fireEvent.click(getByRole("button", { name: "Lịch sử" }));
    expect(getByText(run.experimentId)).toBeTruthy();

    unmount();
    await waitFor(() => expect(mocks.close).toHaveBeenCalledOnce());
  });
});
