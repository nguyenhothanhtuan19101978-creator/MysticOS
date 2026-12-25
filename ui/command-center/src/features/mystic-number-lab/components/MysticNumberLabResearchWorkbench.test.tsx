import { createElement, type ComponentType } from "react";
import { fireEvent, render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ExperimentRunRecord } from "../research/ExperimentRunContracts";
import type { ExperimentSnapshot } from "../research/ImmutableSnapshotStore";

const mocks = vi.hoisted(() => ({
  listRuns: vi.fn(),
  listSnapshots: vi.fn(),
  close: vi.fn(),
}));

vi.mock("../research/MysticNumberLabResearchRuntime", () => ({
  createMysticNumberLabResearchRuntime: () => ({
    listRuns: mocks.listRuns,
    listSnapshots: mocks.listSnapshots,
    close: mocks.close,
  }),
}));

import { MysticNumberLabResearchWorkbench } from "./MysticNumberLabResearchWorkbench";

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

describe("MysticNumberLabResearchWorkbench", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.listRuns.mockResolvedValue([run]);
    mocks.listSnapshots.mockResolvedValue([snapshot]);
  });

  it("keeps production Run disabled and displays every missing preflight gate", async () => {
    const { getByRole, getByText, unmount } = render(
      createElement(MysticNumberLabResearchWorkbench),
    );

    fireEvent.click(
      getByRole("button", { name: "Mystic Number Lab · Research" }),
    );
    expect(
      (
        getByRole("button", {
          name: /Run production · Locked/,
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
    expect(getByText("BLOCKED · 7 blocker(s)")).toBeTruthy();
    expect(getByText(/Chưa có consensus dataset production/)).toBeTruthy();
    expect(mocks.listRuns).toHaveBeenCalledWith({ limit: 50 });

    unmount();
    await waitFor(() => expect(mocks.close).toHaveBeenCalledOnce());
  });

  it("ignores caller-asserted evidence and callbacks; production Run remains locked", async () => {
    const onRunProduction = vi.fn().mockResolvedValue(undefined);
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
    const UntrustedWorkbench =
      MysticNumberLabResearchWorkbench as unknown as ComponentType<Record<string, unknown>>;
    const { getByRole, getByText, unmount } = render(
      createElement(UntrustedWorkbench, forgedProps),
    );

    fireEvent.click(
      getByRole("button", { name: "Mystic Number Lab · Research" }),
    );
    const runButton = getByRole("button", {
      name: /Run production · Locked/,
    }) as HTMLButtonElement;
    expect(runButton.disabled).toBe(true);
    expect(getByText("BLOCKED · 7 blocker(s)")).toBeTruthy();
    fireEvent.click(runButton);
    expect(onRunProduction).not.toHaveBeenCalled();

    unmount();
    await waitFor(() => expect(mocks.close).toHaveBeenCalledOnce());
  });

  it("shows progress, persisted snapshots and history from the read-only runtime", async () => {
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
