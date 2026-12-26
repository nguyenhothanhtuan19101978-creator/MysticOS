import { useEffect, useRef, useState } from "react";
import type { ExperimentRunRecord } from "../research/ExperimentRunContracts";
import {
  createMysticNumberLabResearchRuntime,
  type MysticNumberLabResearchRuntime,
} from "../research/MysticNumberLabResearchRuntime";
import { exportMysticNumberLabRunArchive } from "../../../application/mystic-number-lab/exportMysticNumberLabRunArchive";

interface RuntimeSession {
  run<T>(
    operation: (runtime: MysticNumberLabResearchRuntime) => Promise<T>,
  ): Promise<T>;
}

const TERMINAL_STATUSES = new Set(["completed", "partial", "failed"]);

const launcherStyle = {
  position: "fixed" as const,
  left: 24,
  bottom: 88,
  zIndex: 50,
  pointerEvents: "auto" as const,
  border: "1px solid rgba(148, 163, 184, 0.45)",
  borderRadius: 999,
  padding: "11px 16px",
  color: "#e2e8f0",
  background: "#172033",
  boxShadow: "0 8px 28px rgba(0,0,0,0.35)",
  fontSize: 13,
  fontWeight: 650,
  cursor: "pointer",
};

const panelStyle = {
  position: "fixed" as const,
  left: 24,
  bottom: 140,
  zIndex: 50,
  width: "min(520px, calc(100vw - 48px))",
  maxHeight: "min(68vh, 620px)",
  overflowY: "auto" as const,
  boxSizing: "border-box" as const,
  pointerEvents: "auto" as const,
  padding: 18,
  border: "1px solid rgba(148, 163, 184, 0.35)",
  borderRadius: 16,
  color: "#e5e7eb",
  background: "rgba(15, 23, 42, 0.97)",
  boxShadow: "0 18px 54px rgba(0,0,0,0.48)",
  backdropFilter: "blur(16px)",
};

const actionStyle = {
  border: "1px solid rgba(148, 163, 184, 0.45)",
  borderRadius: 8,
  padding: "7px 10px",
  color: "#e2e8f0",
  background: "#263449",
  fontSize: 12,
  cursor: "pointer",
};

function isTerminal(run: ExperimentRunRecord): boolean {
  return TERMINAL_STATUSES.has(run.status);
}

function formatDate(value: string): string {
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp)
    ? new Date(timestamp).toLocaleString()
    : value;
}

export function MysticNumberLabRunArchiveFeature() {
  const archiveDetailsRef = useRef<HTMLDetailsElement | null>(null);
  const [runs, setRuns] = useState<readonly ExperimentRunRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [exportingRunId, setExportingRunId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [runtimeInitialization, setRuntimeInitialization] = useState<{
    runtime: ReturnType<typeof createMysticNumberLabResearchRuntime> | null;
    error: string;
  }>(() => ({ runtime: null, error: "" }));
  const [notice, setNotice] = useState("");
  const sessionRef = useRef<RuntimeSession | null>(null);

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
      const initializationError =
        cause instanceof Error
          ? cause.message
          : "IndexedDB không khả dụng trong trình duyệt này.";
      queueMicrotask(() => {
        if (!active) return;
        setRuntimeInitialization({ runtime: null, error: initializationError });
      });
      return () => {
        active = false;
      };
    }
    queueMicrotask(() => {
      if (!active) return;
      setRuntimeInitialization({ runtime, error: "" });
    });
    let activeOperations = 0;
    let disposeRequested = false;
    let closed = false;

    const session: RuntimeSession = {
      async run<T>(
        operation: (ownedRuntime: MysticNumberLabResearchRuntime) => Promise<T>,
      ): Promise<T> {
        if (disposeRequested || closed) {
          throw new Error(
            "Mystic Number Lab archive view is no longer active.",
          );
        }
        activeOperations += 1;
        try {
          return await operation(runtime);
        } finally {
          activeOperations -= 1;
          if (disposeRequested && activeOperations === 0 && !closed) {
            closed = true;
            runtime.close();
          }
        }
      },
    };

    sessionRef.current = session;

    // Runtime construction is lazy; do not open IndexedDB until the user opens this panel.
    return () => {
      active = false;
      disposeRequested = true;
      if (sessionRef.current === session) sessionRef.current = null;
      if (activeOperations === 0 && !closed) {
        closed = true;
        runtime.close();
      }
    };
  }, []);

  async function refreshHistory() {
    const session = sessionRef.current;
    if (!session) return;
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const nextRuns = await session.run((runtime) =>
        runtime.listRuns({ limit: 50 }),
      );
      if (sessionRef.current === session) setRuns(nextRuns);
    } catch (cause) {
      if (sessionRef.current === session) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Không thể tải lịch sử nghiên cứu.",
        );
      }
    } finally {
      if (sessionRef.current === session) setLoading(false);
    }
  }

  async function exportRun(run: ExperimentRunRecord) {
    const session = sessionRef.current;
    if (!session || !isTerminal(run) || exportingRunId) return;
    setExportingRunId(run.runId);
    setError("");
    setNotice("");
    try {
      const result = await session.run((runtime) =>
        exportMysticNumberLabRunArchive({
          runtime,
          runId: run.runId,
        }),
      );
      if (sessionRef.current === session) {
        setNotice(
          `Đã tạo archive ${result.fileName} qua ${result.method === "picker" ? "hộp thoại chọn tệp" : "tải xuống"}. Read-back độc lập: ${result.readBackVerified === true ? "PASS — bytes đọc lại khớp chính xác." : "NOT VERIFIED — không xác nhận được bytes độc lập."} Snapshot gốc vẫn được giữ nguyên.`,
        );
      }
    } catch (cause) {
      if (sessionRef.current === session) {
        setError(
          cause instanceof Error ? cause.message : "Không thể xuất archive.",
        );
      }
    } finally {
      if (sessionRef.current === session) setExportingRunId(null);
    }
  }

  return (
    <>
      <details
        ref={archiveDetailsRef}
        style={{
          position: "fixed",
          left: 24,
          bottom: 88,
          zIndex: 50,
          pointerEvents: "auto",
        }}
        onToggle={(event) => {
          if (event.currentTarget.open) void refreshHistory();
        }}
      >
        <summary style={{ ...launcherStyle, listStyle: "none" }}>
          Hồ sơ kỹ thuật · Lịch sử & Archive
        </summary>
        <section
          id="mnl-run-archive-panel"
          role="dialog"
          aria-label="Lịch sử nghiên cứu và xuất archive Mystic Number Lab"
          style={panelStyle}
        >
          <header
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>
                Lịch sử nghiên cứu
              </div>
              <div style={{ marginTop: 4, color: "#94a3b8", fontSize: 11 }}>
                Tối đa 50 run gần nhất · dữ liệu chỉ đọc
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                style={actionStyle}
                onClick={() => void refreshHistory()}
                disabled={loading}
              >
                {loading ? "Đang tải…" : "Làm mới"}
              </button>
              <button
                type="button"
                style={actionStyle}
                onClick={() => {
                  if (archiveDetailsRef.current) {
                    archiveDetailsRef.current.open = false;
                  }
                }}
                aria-label="Đóng"
              >
                Đóng
              </button>
            </div>
          </header>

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
          {notice && (
            <p role="status" style={{ color: "#86efac", fontSize: 12 }}>
              {notice}
            </p>
          )}

          {!runs.length && !error && (
            <p style={{ color: "#cbd5e1", fontSize: 13 }}>
              {loading
                ? "Đang đọc lịch sử nghiên cứu…"
                : "Chưa có run nghiên cứu được lưu trong hồ sơ trình duyệt này."}
            </p>
          )}

          <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
            {runs.map((run) => {
              const terminal = isTerminal(run);
              return (
                <article
                  key={run.runId}
                  style={{
                    padding: 12,
                    border: "1px solid rgba(148, 163, 184, 0.22)",
                    borderRadius: 10,
                    background: "rgba(30, 41, 59, 0.72)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: 12,
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 650,
                          overflowWrap: "anywhere",
                        }}
                      >
                        {run.experimentId}
                      </div>
                      <div
                        style={{ marginTop: 4, color: "#94a3b8", fontSize: 11 }}
                      >
                        {run.runId}
                      </div>
                    </div>
                    <span
                      style={{
                        flexShrink: 0,
                        fontSize: 11,
                        color: terminal ? "#86efac" : "#fcd34d",
                      }}
                    >
                      {run.status}
                    </span>
                  </div>
                  <div
                    style={{
                      marginTop: 8,
                      color: "#cbd5e1",
                      fontSize: 11,
                      lineHeight: 1.6,
                    }}
                  >
                    <div>
                      {run.dataset.lotteryTypeId} / {run.dataset.regionId} ·{" "}
                      {run.dataset.drawCount} kỳ
                    </div>
                    <div>
                      {formatDate(run.createdAt)} · {run.artifacts.length}{" "}
                      artifacts
                    </div>
                  </div>
                  <div style={{ marginTop: 10 }}>
                    <button
                      type="button"
                      style={{
                        ...actionStyle,
                        opacity: terminal && !exportingRunId ? 1 : 0.45,
                      }}
                      disabled={!terminal || exportingRunId !== null}
                      onClick={() => void exportRun(run)}
                    >
                      {exportingRunId === run.runId
                        ? "Đang xuất…"
                        : terminal
                          ? "Xuất verified archive"
                          : "Chỉ xuất run đã kết thúc"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <p
            style={{
              margin: "14px 0 0",
              color: "#94a3b8",
              fontSize: 11,
              lineHeight: 1.5,
            }}
          >
            Chức năng này chỉ đọc lịch sử và tạo bản export. Không xóa, giải
            phóng hay thay đổi snapshot gốc; mặc định retain-forever được giữ
            nguyên.
          </p>
        </section>
      </details>
    </>
  );
}
