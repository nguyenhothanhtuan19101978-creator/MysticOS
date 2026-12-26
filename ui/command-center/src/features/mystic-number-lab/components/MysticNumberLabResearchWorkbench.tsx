import { useEffect, useRef, useState } from "react";
import type { ExperimentRunRecord } from "../research/ExperimentRunContracts";
import type { ExperimentSnapshot } from "../research/ImmutableSnapshotStore";
import { createMysticNumberLabResearchRuntime } from "../research/MysticNumberLabResearchRuntime";
import { createMysticNumberLabLocalDevRun } from "../research/LocalDevResearchComposition";
import {
  evaluateResearchPreflight,
  UNCONFIGURED_RESEARCH_PREFLIGHT,
  type ResearchPreflightVerificationFacts,
} from "../research/ResearchPreflight";
import type {
  ResearchPipelineAdapters,
  ResearchPipelineDataset,
} from "../research/ResearchPipelineOrchestrator";
import type {
  ResearchPipelineRunExecution,
  ResearchPipelineRunInput,
} from "../research/ResearchPipelineRunService";

export interface MysticNumberLabResearchExecutionPort {
  execute(
    input: ResearchPipelineRunInput,
    dataset: ResearchPipelineDataset,
    adapters: ResearchPipelineAdapters,
  ): Promise<ResearchPipelineRunExecution>;
}

export interface MysticNumberLabResearchWorkbenchProps {
  /** Host-provided verifier facts for displaying Production readiness; not a security boundary. */
  readonly preflightEvidence?: ResearchPreflightVerificationFacts;
  /** Application-owned Production composition; the runtime still enforces production provenance. */
  readonly onRunProduction?: (
    runtime: MysticNumberLabResearchExecutionPort,
  ) => Promise<ResearchPipelineRunExecution>;
}

interface RuntimeSession extends MysticNumberLabResearchExecutionPort {
  listRuns(): Promise<readonly ExperimentRunRecord[]>;
  listSnapshots(runId: string): Promise<readonly ExperimentSnapshot[]>;
  close(): void;
}

type WorkbenchTab = "setup" | "progress" | "results" | "history";

const TABS: readonly { id: WorkbenchTab; label: string }[] = [
  { id: "setup", label: "Research Setup" },
  { id: "progress", label: "Tiến trình" },
  { id: "results", label: "Kết quả" },
  { id: "history", label: "Lịch sử" },
];

const REQUIRED_ADAPTERS = [
  "buildContext",
  "runP3Measurements",
  "runNullValidation",
  "runWalkForwardValidation",
  "runConformalValidation",
] as const;

const REQUIRED_P4_EXECUTORS = [
  "p4_null_validation",
  "p4_walk_forward_validation",
  "p4_conformal_validation",
] as const;

const launcherStyle = {
  position: "fixed" as const,
  left: 24,
  bottom: 142,
  zIndex: 50,
  pointerEvents: "auto" as const,
  border: "1px solid rgba(96, 165, 250, 0.55)",
  borderRadius: 999,
  padding: "11px 16px",
  color: "#eff6ff",
  background: "#1e3a5f",
  boxShadow: "0 8px 28px rgba(0,0,0,0.35)",
  fontSize: 13,
  fontWeight: 650,
  cursor: "pointer",
};

const panelStyle = {
  position: "fixed" as const,
  left: 24,
  bottom: 198,
  zIndex: 50,
  width: "min(760px, calc(100vw - 48px))",
  maxHeight: "min(76vh, 760px)",
  overflowY: "auto" as const,
  boxSizing: "border-box" as const,
  pointerEvents: "auto" as const,
  padding: 18,
  border: "1px solid rgba(96, 165, 250, 0.35)",
  borderRadius: 16,
  color: "#e5e7eb",
  background: "rgba(15, 23, 42, 0.98)",
  boxShadow: "0 18px 54px rgba(0,0,0,0.48)",
  backdropFilter: "blur(16px)",
};

const actionStyle = {
  border: "1px solid rgba(148, 163, 184, 0.4)",
  borderRadius: 8,
  padding: "7px 10px",
  color: "#e2e8f0",
  background: "#263449",
  fontSize: 12,
  cursor: "pointer",
};

const mutedStyle = { color: "#94a3b8", fontSize: 12, lineHeight: 1.55 };
const cardStyle = {
  padding: 12,
  border: "1px solid rgba(148, 163, 184, 0.22)",
  borderRadius: 10,
  background: "rgba(30, 41, 59, 0.65)",
};

function formatDate(value?: string): string {
  if (!value) return "—";
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp)
    ? new Date(timestamp).toLocaleString()
    : value;
}

function statusLabel(status: ExperimentRunRecord["status"]): string {
  const labels: Record<ExperimentRunRecord["status"], string> = {
    queued: "Đang chờ",
    running: "Đang chạy",
    completed: "Hoàn tất",
    partial: "Một phần",
    failed: "Thất bại",
  };
  return labels[status];
}

export function MysticNumberLabResearchWorkbench({
  preflightEvidence,
  onRunProduction,
}: MysticNumberLabResearchWorkbenchProps = {}) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<WorkbenchTab>("setup");
  const [runs, setRuns] = useState<readonly ExperimentRunRecord[]>([]);
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [snapshots, setSnapshots] = useState<readonly ExperimentSnapshot[]>([]);
  const [loading, setLoading] = useState(false);
  const [snapshotLoading, setSnapshotLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [runtimeInitialization, setRuntimeInitialization] = useState<{
    runtime: ReturnType<typeof createMysticNumberLabResearchRuntime> | null;
    error: string;
    localDev: boolean;
  }>(() => ({
    runtime: null,
    error: "",
    localDev: import.meta.env.DEV,
  }));
  const sessionRef = useRef<RuntimeSession | null>(null);
  const preflight = evaluateResearchPreflight(
    preflightEvidence ?? UNCONFIGURED_RESEARCH_PREFLIGHT,
  );
  const selectedRun = runs.find((run) => run.runId === selectedRunId);

  useEffect(() => {
    let active = true;
    const localDev = import.meta.env.DEV;
    let runtime: ReturnType<typeof createMysticNumberLabResearchRuntime>;
    try {
      runtime = createMysticNumberLabResearchRuntime({
        executionMode: localDev ? "local-dev" : "production",
        ...(localDev
          ? {
              persistence: {
                databaseName: "mysticos-mystic-number-lab-research-local-dev",
              },
            }
          : {}),
      });
    } catch (cause) {
      sessionRef.current = null;
      const initializationError =
        cause instanceof Error ? cause.message : "IndexedDB không khả dụng.";
      queueMicrotask(() => {
        if (!active) return;
        setRuntimeInitialization({
          runtime: null,
          error: initializationError,
          localDev,
        });
      });
      return () => {
        active = false;
      };
    }
    queueMicrotask(() => {
      if (!active) return;
      setRuntimeInitialization({ runtime, error: "", localDev });
    });
    let activeOperations = 0;
    let disposeRequested = false;
    let closed = false;

    const finishOperation = () => {
      activeOperations -= 1;
      if (disposeRequested && activeOperations === 0 && !closed) {
        closed = true;
        runtime.close();
      }
    };
    const session: RuntimeSession = {
      async listRuns() {
        if (disposeRequested || closed)
          throw new Error("Research workbench session is closed.");
        activeOperations += 1;
        try {
          return await runtime.listRuns({ limit: 50 });
        } finally {
          finishOperation();
        }
      },
      async listSnapshots(runId) {
        if (disposeRequested || closed)
          throw new Error("Research workbench session is closed.");
        activeOperations += 1;
        try {
          return await runtime.listSnapshots(runId);
        } finally {
          finishOperation();
        }
      },
      async execute(input, dataset, adapters) {
        if (disposeRequested || closed)
          throw new Error("Research workbench session is closed.");
        activeOperations += 1;
        try {
          return await runtime.execute(input, dataset, adapters);
        } finally {
          finishOperation();
        }
      },
      close() {
        disposeRequested = true;
        if (activeOperations === 0 && !closed) {
          closed = true;
          runtime.close();
        }
      },
    };

    sessionRef.current = session;
    return () => {
      active = false;
      if (sessionRef.current === session) sessionRef.current = null;
      session.close();
    };
  }, []);

  async function refreshHistory() {
    const session = sessionRef.current;
    if (!session) return;
    setLoading(true);
    setError("");
    try {
      const nextRuns = await session.listRuns();
      if (sessionRef.current !== session) return;
      setRuns(nextRuns);
      const nextSelectedId = nextRuns.some((run) => run.runId === selectedRunId)
        ? selectedRunId
        : (nextRuns[0]?.runId ?? null);
      setSelectedRunId(nextSelectedId);
      if (nextSelectedId) {
        setSnapshotLoading(true);
        const nextSnapshots = await session.listSnapshots(nextSelectedId);
        if (sessionRef.current === session) setSnapshots(nextSnapshots);
      } else {
        setSnapshots([]);
      }
    } catch (cause) {
      if (sessionRef.current === session) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Không thể đọc research history.",
        );
      }
    } finally {
      if (sessionRef.current === session) {
        setLoading(false);
        setSnapshotLoading(false);
      }
    }
  }

  async function selectRun(runId: string) {
    const session = sessionRef.current;
    if (!session) return;
    setSelectedRunId(runId);
    setSnapshots([]);
    setSnapshotLoading(true);
    setError("");
    try {
      const nextSnapshots = await session.listSnapshots(runId);
      if (sessionRef.current === session) setSnapshots(nextSnapshots);
    } catch (cause) {
      if (sessionRef.current === session) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Không thể đọc snapshot của run.",
        );
      }
    } finally {
      if (sessionRef.current === session) setSnapshotLoading(false);
    }
  }

  function applyExecution(execution: ResearchPipelineRunExecution) {
    setRuns((current) =>
      [
        execution.run,
        ...current.filter((run) => run.runId !== execution.run.runId),
      ].slice(0, 50),
    );
    setSelectedRunId(execution.run.runId);
    setSnapshots(execution.snapshots);
    setSnapshotLoading(false);
    setActiveTab("progress");
    setError(execution.error ?? "");
  }

  async function runLocalDev() {
    const session = sessionRef.current;
    if (!runtimeInitialization.localDev || !session || running) return;
    setRunning(true);
    setError("");
    try {
      const composition = await createMysticNumberLabLocalDevRun();
      const execution = await session.execute(
        composition.input,
        composition.dataset,
        composition.adapters,
      );
      applyExecution(execution);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Local/Dev research execution failed.",
      );
    } finally {
      setRunning(false);
    }
  }

  async function runProduction() {
    const session = sessionRef.current;
    if (!session || !preflight.ready || !onRunProduction || running) return;
    setRunning(true);
    setError("");
    try {
      applyExecution(await onRunProduction(session));
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Production research execution failed.",
      );
    } finally {
      setRunning(false);
    }
  }

  function openWorkbench() {
    setOpen(true);
    void refreshHistory();
  }

  return (
    <>
      <button
        type="button"
        style={launcherStyle}
        aria-expanded={open}
        aria-controls="mnl-research-workbench"
        onClick={() => (open ? setOpen(false) : openWorkbench())}
      >
        Mystic Number Lab · Research
      </button>
      {open && (
        <section
          id="mnl-research-workbench"
          role="dialog"
          aria-label="Mystic Number Lab Research Workbench"
          style={panelStyle}
        >
          <header
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: 12,
            }}
          >
            <div>
              <div style={{ fontSize: 17, fontWeight: 750 }}>
                Mystic Number Lab
              </div>
              <div style={{ ...mutedStyle, marginTop: 3 }}>
                {runtimeInitialization.localDev
                  ? "Research workflow · Local/Dev sandbox"
                  : "Research workflow · Production"}
              </div>
            </div>
            <button
              type="button"
              style={actionStyle}
              onClick={() => setOpen(false)}
            >
              Đóng
            </button>
          </header>

          <nav
            aria-label="Research workflow"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 7,
              margin: "16px 0",
            }}
          >
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                style={{
                  ...actionStyle,
                  background: activeTab === tab.id ? "#1d4ed8" : "#263449",
                  borderColor:
                    activeTab === tab.id
                      ? "#60a5fa"
                      : "rgba(148, 163, 184, 0.4)",
                }}
                aria-pressed={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
            <button
              type="button"
              style={{ ...actionStyle, marginLeft: "auto" }}
              onClick={() => void refreshHistory()}
              disabled={loading}
            >
              {loading ? "Đang tải…" : "Làm mới"}
            </button>
          </nav>

          {(error || runtimeInitialization.error) && (
            <p
              role="alert"
              style={{
                color: "#fca5a5",
                fontSize: 12,
                overflowWrap: "anywhere",
              }}
            >
              {error || runtimeInitialization.error}
            </p>
          )}

          {activeTab === "setup" && (
            <div style={{ display: "grid", gap: 12 }}>
              <section style={cardStyle}>
                <div style={{ fontWeight: 700, marginBottom: 5 }}>
                  1. Research scope & consensus input
                </div>
                <p style={mutedStyle}>
                  {runtimeInitialization.localDev
                    ? "Local/Dev chạy bộ consensus fixture tổng hợp có nhãn demo qua CrossSourceConsensusGate; dữ liệu chỉ nằm trong IndexedDB local-dev riêng, không đại diện dữ liệu Production."
                    : preflight.checks[0].ready
                      ? "Consensus dataset production đã được khai báo trong preflight."
                      : "Chưa có production dossier được kết nối."}
                  {!runtimeInitialization.localDev &&
                    " Dataset, lottery/region scope, issuer/station catalogue và source evidence được nhận từ integration của ứng dụng."}
                </p>
                <div style={mutedStyle}>
                  {runtimeInitialization.localDev
                    ? "Dataset intake: 16 synthetic Local/Dev draws · consensus gate passed at run time"
                    : `Dataset intake: ${preflight.checks[0].ready ? "available" : "chưa provision"} · Consensus provenance: ${preflight.checks[1].ready ? "available" : "chưa được cung cấp"}`}
                </div>
              </section>
              <section style={cardStyle}>
                <div style={{ fontWeight: 700, marginBottom: 8 }}>
                  2. Method & adapter configuration
                </div>
                <div style={{ ...mutedStyle, marginBottom: 7 }}>
                  Năm role bắt buộc trong ResearchPipelineAdapters:
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                    gap: 7,
                  }}
                >
                  {REQUIRED_ADAPTERS.map((role) => (
                    <div
                      key={role}
                      style={{
                        padding: 8,
                        borderRadius: 7,
                        background: "rgba(15, 23, 42, 0.75)",
                        fontSize: 11,
                      }}
                    >
                      <div style={{ fontWeight: 650 }}>{role}</div>
                      <div
                        style={{
                          color:
                            runtimeInitialization.localDev ||
                            preflight.checks[5].ready
                              ? "#86efac"
                              : "#fbbf24",
                          marginTop: 3,
                        }}
                      >
                        {runtimeInitialization.localDev
                          ? "Local/Dev adapter active"
                          : preflight.checks[5].ready
                            ? "Manifest available"
                            : "Chưa được bind Production"}
                      </div>
                    </div>
                  ))}
                </div>
                <p style={{ ...mutedStyle, marginTop: 9 }}>
                  {runtimeInitialization.localDev
                    ? "Local/Dev dùng HMM parameter profile cố định dành riêng cho demo; đây không phải model đã duyệt. P4 không chạy trong profile này và được ghi nhận not-run."
                    : "Production adapter manifest và parameter registry do application composition cung cấp."}
                </p>
                <div style={{ ...mutedStyle, marginTop: 8 }}>
                  {runtimeInitialization.localDev ? (
                    "P4 validation: not-run trong Local/Dev profile."
                  ) : (
                    <>
                      P4 executors: {REQUIRED_P4_EXECUTORS.join(" · ")} ·{" "}
                      {preflight.checks[4].ready
                        ? "source-bound available"
                        : "chưa provision"}
                    </>
                  )}
                </div>
              </section>
              {!runtimeInitialization.localDev && (
                <section style={cardStyle}>
                  <div style={{ fontWeight: 700, marginBottom: 8 }}>
                    3. Production readiness
                  </div>
                  <div
                    role="status"
                    aria-label={
                      preflight.ready
                        ? "Production preflight ready"
                        : "Production preflight incomplete"
                    }
                    style={{
                      color: preflight.ready ? "#86efac" : "#fbbf24",
                      fontWeight: 700,
                      fontSize: 13,
                      marginBottom: 8,
                    }}
                  >
                    {preflight.ready
                      ? "READY"
                      : `INCOMPLETE · ${preflight.blockers.length} item(s)`}
                  </div>
                  <div style={{ display: "grid", gap: 8 }}>
                    {preflight.checks.map((check) => (
                      <div
                        key={check.id}
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 8,
                          fontSize: 12,
                        }}
                      >
                        <span
                          aria-hidden="true"
                          style={{ color: check.ready ? "#86efac" : "#fbbf24" }}
                        >
                          {check.ready ? "✓" : "●"}
                        </span>
                        <div>
                          <div>{check.label}</div>
                          {!check.ready && (
                            <div style={{ color: "#fbbf24", marginTop: 2 }}>
                              {check.blocker}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                {runtimeInitialization.localDev && (
                  <button
                    type="button"
                    style={{
                      ...actionStyle,
                      background: "#14532d",
                      borderColor: "#4ade80",
                    }}
                    disabled={running || !runtimeInitialization.runtime}
                    onClick={() => void runLocalDev()}
                  >
                    {running
                      ? "Đang chạy Local/Dev…"
                      : "Run Local/Dev · Demo fixture"}
                  </button>
                )}
                {!runtimeInitialization.localDev && (
                  <button
                    type="button"
                    style={actionStyle}
                    disabled={
                      !preflight.ready ||
                      !onRunProduction ||
                      running ||
                      !runtimeInitialization.runtime
                    }
                    onClick={() => void runProduction()}
                  >
                    {running ? "Đang chạy…" : "Run production"}
                  </button>
                )}
                <span style={mutedStyle}>
                  {runtimeInitialization.localDev
                    ? "Local/Dev không phụ thuộc Production preflight; dữ liệu demo được lưu trong kho riêng."
                    : "Production cần preflight facts và application-owned execution callback."}
                </span>
              </div>
            </div>
          )}

          {activeTab === "progress" && (
            <section style={cardStyle}>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>
                Run progress
              </div>
              {selectedRun ? (
                <>
                  <div style={{ fontSize: 13, fontWeight: 650 }}>
                    {selectedRun.experimentId}
                  </div>
                  <div style={{ ...mutedStyle, marginTop: 4 }}>
                    {selectedRun.runId}
                  </div>
                  <div style={{ marginTop: 10 }}>
                    Trạng thái:{" "}
                    <strong>{statusLabel(selectedRun.status)}</strong> (
                    {selectedRun.status})
                  </div>
                  <div style={mutedStyle}>
                    Created: {formatDate(selectedRun.createdAt)}
                  </div>
                  <div style={mutedStyle}>
                    Started: {formatDate(selectedRun.startedAt)} · Completed:{" "}
                    {formatDate(selectedRun.completedAt)}
                  </div>
                  <div style={{ ...mutedStyle, marginTop: 8 }}>
                    Tiến trình chi tiết được biểu diễn bằng các stage artifact
                    đã persist; không suy diễn phần trăm khi runtime chưa lưu
                    progress event.
                  </div>
                  <div style={{ marginTop: 8 }}>
                    Artifacts persisted: {selectedRun.artifacts.length}
                  </div>
                </>
              ) : (
                <p style={mutedStyle}>
                  Chưa có run record. Không có tiến trình nào đang chạy.
                </p>
              )}
            </section>
          )}

          {activeTab === "results" && (
            <section style={{ display: "grid", gap: 9 }}>
              <div style={{ fontWeight: 700 }}>
                Persisted results & snapshots
              </div>
              {!selectedRun && (
                <p style={mutedStyle}>Chưa có run để hiển thị kết quả.</p>
              )}
              {snapshotLoading && <p style={mutedStyle}>Đang đọc snapshots…</p>}
              {selectedRun && !snapshotLoading && snapshots.length === 0 && (
                <p style={mutedStyle}>Run này chưa có snapshot được persist.</p>
              )}
              {snapshots.map((snapshot) => (
                <article key={snapshot.snapshotId} style={cardStyle}>
                  <div style={{ fontWeight: 650, fontSize: 12 }}>
                    {snapshot.snapshotId}
                  </div>
                  <div style={{ ...mutedStyle, marginTop: 4 }}>
                    SHA-256: {snapshot.contentHash}
                  </div>
                  <div style={mutedStyle}>
                    Created: {formatDate(snapshot.createdAt)}
                  </div>
                  <details style={{ marginTop: 8 }}>
                    <summary style={{ cursor: "pointer", fontSize: 12 }}>
                      Xem snapshot payload
                    </summary>
                    <pre
                      style={{
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                        fontSize: 10,
                        color: "#cbd5e1",
                      }}
                    >
                      {JSON.stringify(snapshot.payload, null, 2)}
                    </pre>
                  </details>
                </article>
              ))}
              {selectedRun && selectedRun.artifacts.length > 0 && (
                <section style={cardStyle}>
                  <div style={{ fontWeight: 650, marginBottom: 7 }}>
                    Artifact references
                  </div>
                  {selectedRun.artifacts.map((artifact) => (
                    <div
                      key={artifact.artifactId}
                      style={{
                        ...mutedStyle,
                        overflowWrap: "anywhere",
                        marginBottom: 5,
                      }}
                    >
                      {artifact.stage} · {artifact.methodId}@
                      {artifact.methodVersion} · {artifact.contentHash}
                    </div>
                  ))}
                </section>
              )}
            </section>
          )}

          {activeTab === "history" && (
            <section style={{ display: "grid", gap: 8 }}>
              <div style={{ fontWeight: 700 }}>
                Run history · 50 bản ghi gần nhất
              </div>
              {!runs.length && (
                <p style={mutedStyle}>
                  {loading
                    ? "Đang đọc lịch sử…"
                    : "Chưa có run nghiên cứu được lưu trong hồ sơ trình duyệt này."}
                </p>
              )}
              {runs.map((run) => (
                <button
                  key={run.runId}
                  type="button"
                  onClick={() => {
                    void selectRun(run.runId);
                    setActiveTab("progress");
                  }}
                  aria-pressed={selectedRunId === run.runId}
                  style={{
                    ...cardStyle,
                    textAlign: "left",
                    color: "#e5e7eb",
                    cursor: "pointer",
                    borderColor:
                      selectedRunId === run.runId
                        ? "#60a5fa"
                        : "rgba(148, 163, 184, 0.22)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <strong style={{ fontSize: 12 }}>{run.experimentId}</strong>
                    <span style={{ fontSize: 11 }}>
                      {statusLabel(run.status)}
                    </span>
                  </div>
                  <div style={{ ...mutedStyle, marginTop: 4 }}>{run.runId}</div>
                  <div style={mutedStyle}>
                    {run.dataset.lotteryTypeId} / {run.dataset.regionId} ·{" "}
                    {run.dataset.drawCount} draws · {formatDate(run.createdAt)}
                  </div>
                </button>
              ))}
            </section>
          )}
        </section>
      )}
    </>
  );
}
