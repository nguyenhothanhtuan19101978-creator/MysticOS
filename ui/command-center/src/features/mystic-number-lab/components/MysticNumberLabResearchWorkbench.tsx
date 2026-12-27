import { useCallback, useEffect, useRef, useState } from "react";
import { MysticNumberLabLiveResultsPanel } from "./MysticNumberLabLiveResultsPanel";
import { IChing64ReferencePanel } from "./IChing64ReferencePanel";
import { MysticNumberLabEnsemblePanel } from "./MysticNumberLabEnsemblePanel";
import type { XSMBLiveResponse } from "./XSMBLiveDataContract";
import {
  XSMB27ForecastPanel,
  type XSMB27MethodId,
  type XSMB27ResearchEvidenceRow,
  type XSMB27SelectedRun,
} from "./XSMB27ForecastPanel";
import type { ExperimentRunRecord } from "../research/ExperimentRunContracts";
import type { ExperimentSnapshot } from "../research/ImmutableSnapshotStore";
import { createMysticNumberLabResearchRuntime } from "../research/MysticNumberLabResearchRuntime";
import { createMysticNumberLabLocalDevRun } from "../research/LocalDevResearchComposition";
import {
  evaluateResearchPreflight,
  UNCONFIGURED_RESEARCH_PREFLIGHT,
} from "../research/ResearchPreflight";
import type { P3MeasurementAdapterBundle } from "../research/P3MeasurementAdapterContract";
import { generateXSMB27ReferenceProposals } from "./XSMB27ReferenceProposalGenerator";
import type {
  ResearchPipelineAdapters,
  ResearchPipelineDataset,
  ResearchPipelineResult,
  ValidationStageEvidence,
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

interface RuntimeSession extends MysticNumberLabResearchExecutionPort {
  listRuns(): Promise<readonly ExperimentRunRecord[]>;
  listSnapshots(runId: string): Promise<readonly ExperimentSnapshot[]>;
  close(): void;
}

type WorkbenchTab = "setup" | "progress" | "results" | "ensemble";

const TABS: readonly { id: WorkbenchTab; label: string }[] = [
  { id: "setup", label: "Research Setup" },
  { id: "progress", label: "Tiến trình" },
  { id: "results", label: "Kết quả" },
  { id: "ensemble", label: "Layered Ensemble" },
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
  inset: 0,
  zIndex: 1000,
  width: "100vw",
  height: "100dvh",
  display: "flex",
  flexDirection: "column" as const,
  overflow: "hidden" as const,
  boxSizing: "border-box" as const,
  pointerEvents: "auto" as const,
  padding: 0,
  border: 0,
  borderRadius: 0,
  color: "#e5e7eb",
  background: "rgba(15, 23, 42, 0.99)",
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
    ? new Date(timestamp).toLocaleString("vi-VN")
    : value;
}

function vietnamDrawDate(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function readPersistedMeasurements(
  snapshots: readonly ExperimentSnapshot[],
): P3MeasurementAdapterBundle | null {
  const p3Snapshot = snapshots.find((snapshot) => {
    if (!isRecord(snapshot.payload)) return false;
    return snapshot.payload.stage === "p3_measurement";
  });
  if (!p3Snapshot || !isRecord(p3Snapshot.payload)) return null;
  const candidate = p3Snapshot.payload.measurements;
  if (
    !isRecord(candidate) ||
    !Array.isArray(candidate.csi) ||
    !isRecord(candidate.tir) ||
    !Array.isArray(candidate.hmm) ||
    !Array.isArray(candidate.limitations)
  ) {
    return null;
  }
  return candidate as unknown as P3MeasurementAdapterBundle;
}

interface AlgorithmSignalRow {
  readonly key: string;
  readonly methodId?: XSMB27MethodId;
  readonly tierId?: string;
  readonly algorithm: string;
  readonly proposedNumbers: string;
  readonly analysisMetric: string;
  readonly status: string;
  readonly detail?: string;
}

function formatAnalysisNumber(value: number): string {
  return new Intl.NumberFormat("vi-VN", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
    useGrouping: false,
  }).format(value);
}

function formatTierLabel(tierId: string): string {
  const labels: Record<string, string> = {
    special: "Giải đặc biệt",
    first: "Giải nhất",
    second: "Giải nhì",
    third: "Giải ba",
  };
  return labels[tierId] ?? "Hạng " + tierId;
}

function evidenceStatus(evidence: ValidationStageEvidence | null): {
  readonly result: string;
  readonly status: string;
} {
  if (!evidence) {
    return {
      result: "CHƯA CHẠY",
      status: "Chưa có bằng chứng kiểm định cho giai đoạn này.",
    };
  }
  const artifactStatus =
    isRecord(evidence.artifact) && typeof evidence.artifact.status === "string"
      ? evidence.artifact.status
      : null;
  if (artifactStatus === "not-run") {
    return {
      result: "CHƯA CHẠY",
      status:
        evidence.limitations?.join(" ") ||
        "Giai đoạn này được khai báo là chưa chạy.",
    };
  }
  return evidence.passed
    ? {
        result: "ĐẠT",
        status: "Bằng chứng giai đoạn ghi nhận đã đáp ứng điều kiện kiểm định.",
      }
    : {
        result: "CHƯA ĐẠT",
        status:
          evidence.limitations?.join(" ") ||
          "Bằng chứng chưa đáp ứng điều kiện qua kiểm định.",
      };
}

function buildAlgorithmSignalRows(
  measurements: P3MeasurementAdapterBundle | null,
  pipeline: ResearchPipelineResult | null,
  liveData: XSMBLiveResponse,
): readonly AlgorithmSignalRow[] {
  const generation = generateXSMB27ReferenceProposals(liveData);
  const values =
    generation.status === "ready" ? generation.proposals.values : null;
  const generationDetail =
    generation.status === "ready"
      ? [
          "Seed " + generation.proposals.seed,
          ...generation.proposals.limitations,
        ].join(" · ")
      : generation.reason;
  const rows: AlgorithmSignalRow[] = [
    {
      key: "reference-de",
      methodId: "uniform-reference",
      algorithm: "Đề · Uniform Reference v1",
      proposedNumbers: values?.de ?? "CHỜ XSMB LIVE",
      analysisMetric: "2 chữ số · 00–99",
      status: values
        ? "LIVE · mẫu tham chiếu ngẫu nhiên, không phải dự báo."
        : "CHỜ LIVE · " + generationDetail,
      detail: generationDetail,
    },
    {
      key: "reference-three-cang",
      methodId: "uniform-reference",
      algorithm: "3 càng · Uniform Reference v1",
      proposedNumbers: values?.threeCang ?? "CHỜ XSMB LIVE",
      analysisMetric: "3 chữ số · 000–999",
      status: values
        ? "LIVE · mẫu tham chiếu ngẫu nhiên, không phải dự báo."
        : "CHỜ LIVE · " + generationDetail,
      detail: generationDetail,
    },
    {
      key: "reference-bach-thu",
      methodId: "uniform-reference",
      algorithm: "Bạch thủ · Uniform Reference v1",
      proposedNumbers: values?.bachThu ?? "CHỜ XSMB LIVE",
      analysisMetric: "1 số · 00–99",
      status: values
        ? "LIVE · mẫu tham chiếu ngẫu nhiên, không phải dự báo."
        : "CHỜ LIVE · " + generationDetail,
      detail: generationDetail,
    },
    {
      key: "reference-song-thu",
      methodId: "uniform-reference",
      algorithm: "Song thủ · Uniform Reference v1",
      proposedNumbers: values?.songThu.join(" · ") ?? "CHỜ XSMB LIVE",
      analysisMetric: "2 số khác nhau · 00–99",
      status: values
        ? "LIVE · mẫu tham chiếu ngẫu nhiên, không phải dự báo."
        : "CHỜ LIVE · " + generationDetail,
      detail: generationDetail,
    },
  ];

  if (!measurements) {
    rows.push(
      {
        key: "csi-unavailable",
        methodId: "csi",
        algorithm: "Chỉ số cấu trúc tổng hợp (CSI v1)",
        proposedNumbers: "—",
        analysisMetric: "Chưa đủ dữ liệu",
        status: "Không có gói đo lường P3 hợp lệ cho lượt chạy đang chọn.",
      },
      {
        key: "tir-unscored",
        methodId: "tir",
        algorithm: "Cộng hưởng thông tin tô-pô (TIR v0)",
        proposedNumbers: "—",
        analysisMetric: "Chưa chấm điểm",
        status:
          "Hợp đồng P3 yêu cầu TIR giữ trạng thái chưa chấm điểm; không có điểm hoặc xếp hạng lăng kính.",
      },
      {
        key: "mssa-unavailable",
        methodId: "mssa",
        algorithm: "Phân tích phổ kỳ dị đa kênh (MSSA)",
        proposedNumbers: "—",
        analysisMetric: "Chưa đủ dữ liệu",
        status:
          "MSSA cần tối thiểu 8 quan sát cho từng chuỗi đài/hạng; không tự nội suy hoặc ghép chuỗi.",
      },
      {
        key: "hmm-unavailable",
        methodId: "categorical-hmm",
        algorithm: "Mô hình Markov ẩn phân loại (HMM)",
        proposedNumbers: "—",
        analysisMetric: "Chưa đủ dữ liệu",
        status:
          "Không có dữ liệu suy luận để đọc; mô hình chưa phát hành số dự báo.",
      },
    );
  } else {
    for (const item of measurements.csi) {
      const tier = formatTierLabel(item.tierId);
      const entropy = item.result.componentVector.symbolicEntropy;
      if (entropy) {
        rows.push({
          key: "entropy-" + item.stationId + "-" + item.tierId,
          methodId: "shannon-entropy",
          tierId: item.tierId,
          algorithm: "Độ hỗn loạn Shannon (SE) · " + tier,
          proposedNumbers: "—",
          analysisMetric: formatAnalysisNumber(entropy.rawValue) + " bit",
          status:
            "Chỉ số mô tả · " +
            entropy.sampleSize +
            " quan sát · chưa phải kiểm định bất thường.",
        });
      }

      const graph = item.result.componentVector.graphTopology;
      if (graph) {
        rows.push({
          key: "graph-" + item.stationId + "-" + item.tierId,
          methodId: "cooccurrence-graph",
          tierId: item.tierId,
          algorithm: "Đồ thị đồng xuất hiện (CoG) · " + tier,
          proposedNumbers: "—",
          analysisMetric: formatAnalysisNumber(graph.rawValue),
          status:
            "Hệ số phân cụm · " +
            graph.sampleSize +
            " kỳ · chỉ số mô tả trong khoảng 0–1.",
        });
      }

      const score = item.result.score;
      rows.push({
        key: "csi-" + item.stationId + "-" + item.tierId,
        methodId: "csi",
        tierId: item.tierId,
        algorithm: "Chỉ số cấu trúc tổng hợp (CSI v1) · " + tier,
        proposedNumbers: "—",
        analysisMetric:
          item.result.status === "provisional" &&
          typeof score === "number" &&
          Number.isFinite(score)
            ? formatAnalysisNumber(score) + " / 1,000 · Tạm thời"
            : "Chưa đủ dữ liệu",
        status:
          item.result.status === "provisional"
            ? "Tạm thời · chỉ số mô tả; chưa được hiệu chuẩn thành ngưỡng dự báo."
            : "Chưa đủ điều kiện · thành phần bắt buộc thiếu hoặc chưa chuẩn hóa; không tự điền điểm.",
        detail: item.result.limitations.join(" "),
      });
    }

    if (measurements.csi.length === 0) {
      rows.push({
        key: "csi-empty",
        methodId: "csi",
        algorithm: "Chỉ số cấu trúc tổng hợp (CSI v1)",
        proposedNumbers: "—",
        analysisMetric: "Chưa đủ dữ liệu",
        status: "Gói đo lường P3 không có dữ liệu CSI cho đài/hạng nào.",
      });
    }

    rows.push({
      key: "tir-unscored",
      methodId: "tir",
      algorithm: "Cộng hưởng thông tin tô-pô (TIR v0)",
      proposedNumbers: "—",
      analysisMetric: "Chưa chấm điểm",
      status:
        measurements.tir.status === "not_scored"
          ? "Đúng hợp đồng P3: chưa có điểm đã chuẩn hóa theo mô hình rỗng; đây không phải tín hiệu dự báo."
          : "Trạng thái hợp đồng hiện tại: " +
            measurements.tir.status +
            "; không diễn giải thành dự báo.",
      detail: measurements.tir.limitations.join(" "),
    });

    for (const item of measurements.hmm) {
      rows.push({
        key: "hmm-" + item.stationId + "-" + item.tierId,
        methodId: "categorical-hmm",
        tierId: item.tierId,
        algorithm:
          "Mô hình Markov ẩn phân loại (HMM) · " + formatTierLabel(item.tierId),
        proposedNumbers: "—",
        analysisMetric:
          item.inference.observationCount +
          " quan sát · " +
          item.inference.stateCount +
          " trạng thái ẩn",
        status:
          "CHƯA ĐỦ DỮ LIỆU để đề xuất số · tham số được cung cấp từ bên ngoài; mô-đun chỉ thực hiện suy luận/giải mã, chưa huấn luyện mô hình.",
        detail:
          "Bộ tham số: " +
          item.parameterSetId +
          "@" +
          item.parameterSetVersion +
          ". Log-hợp lý (log-likelihood): " +
          formatAnalysisNumber(item.inference.logLikelihood) +
          ". Giá trị trạng thái ẩn không phải số xổ số.",
      });
    }

    for (const item of measurements.mssa ?? []) {
      rows.push({
        key: "mssa-" + item.stationId + "-" + item.tierId,
        methodId: "mssa",
        tierId: item.tierId,
        algorithm:
          "Phân tích phổ kỳ dị đa kênh (MSSA) · " +
          formatTierLabel(item.tierId),
        proposedNumbers: "—",
        analysisMetric:
          formatAnalysisNumber(item.result.retainedEnergy * 100) +
          "% năng lượng tái dựng · " +
          item.result.componentCount +
          " thành phần",
        status:
          "P3 mô tả · " +
          item.result.observationCount +
          " quan sát · " +
          item.result.channelCount +
          " kênh one-hot 00–99 · chưa phải dự báo; chưa có kiểm định P4 chuyên biệt cho MSSA.",
        detail: item.result.limitations.join(" "),
      });
    }
    if ((measurements.mssa ?? []).length === 0) {
      rows.push({
        key: "mssa-insufficient",
        methodId: "mssa",
        algorithm: "Phân tích phổ kỳ dị đa kênh (MSSA)",
        proposedNumbers: "—",
        analysisMetric: "Chưa đủ dữ liệu",
        status:
          "Không có chuỗi đài/hạng nào đạt tối thiểu 8 quan sát hợp lệ cho MSSA.",
      });
    }

    if (measurements.hmm.length === 0) {
      rows.push({
        key: "hmm-empty",
        methodId: "categorical-hmm",
        algorithm: "Mô hình Markov ẩn phân loại (HMM)",
        proposedNumbers: "—",
        analysisMetric: "Chưa đủ dữ liệu",
        status:
          "Gói đo lường P3 không có dữ liệu suy luận HMM cho đài/hạng nào.",
      });
    }
  }

  if (pipeline) {
    const stages: readonly {
      readonly id: string;
      readonly methodId: XSMB27MethodId;
      readonly label: string;
      readonly evidence: ValidationStageEvidence | null;
    }[] = [
      {
        id: "null",
        methodId: "null-model",
        label: "Kiểm định mô hình rỗng (Null-model)",
        evidence: pipeline.validation.null,
      },
      {
        id: "walk-forward",
        methodId: "walk-forward",
        label: "Kiểm định cuốn chiếu (Walk-forward)",
        evidence: pipeline.validation.walkForward,
      },
      {
        id: "conformal",
        methodId: "conformal",
        label: "Kiểm định Conformal",
        evidence: pipeline.validation.conformal,
      },
    ];

    for (const stage of stages) {
      const state = evidenceStatus(stage.evidence);
      rows.push({
        key: "validation-" + stage.id,
        methodId: stage.methodId,
        algorithm: stage.label,
        proposedNumbers: "Không áp dụng",
        analysisMetric: state.result,
        status: state.status,
      });
    }
  }

  return rows;
}

export function MysticNumberLabResearchWorkbench() {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<WorkbenchTab>("setup");
  const [runs, setRuns] = useState<readonly ExperimentRunRecord[]>([]);
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [snapshots, setSnapshots] = useState<readonly ExperimentSnapshot[]>([]);
  const [pipeline, setPipeline] = useState<ResearchPipelineResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [snapshotLoading, setSnapshotLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [liveData, setLiveData] = useState<XSMBLiveResponse>({
    sourceMode: "DEMO",
    snapshot: null,
    collectorStatus: null,
  });
  const [liveDataChecked, setLiveDataChecked] = useState(false);
  const handleLiveDataChange = useCallback((data: XSMBLiveResponse) => {
    setLiveData(data);
    setLiveDataChecked(true);
  }, []);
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
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const preflight = evaluateResearchPreflight(UNCONFIGURED_RESEARCH_PREFLIGHT);
  const selectedRun = runs.find((run) => run.runId === selectedRunId);
  const p3Measurements =
    pipeline?.measurements ?? readPersistedMeasurements(snapshots);
  const algorithmRows = buildAlgorithmSignalRows(
    p3Measurements,
    pipeline,
    liveData,
  );
  const xsmbResearchRows: XSMB27ResearchEvidenceRow[] = algorithmRows.flatMap(
    (row) =>
      row.methodId
        ? [
            {
              methodId: row.methodId,
              ...(row.tierId ? { tierId: row.tierId } : {}),
              analysisMetric: row.analysisMetric,
              status: row.status,
              ...(row.detail ? { detail: row.detail } : {}),
            },
          ]
        : [],
  );
  const xsmbSelectedRun: XSMB27SelectedRun | null = selectedRun
    ? {
        experimentId: selectedRun.experimentId,
        lotteryTypeId: selectedRun.dataset.lotteryTypeId,
        regionId: selectedRun.dataset.regionId,
        drawCount: selectedRun.dataset.drawCount,
      }
    : null;

  useEffect(() => {
    if (!open) return;

    const launcher = launcherRef.current;
    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleDialogKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;
      if (!dialog) return;

      const focusableElements = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => {
        if (element.closest("[hidden]")) return false;
        if (element.getAttribute("aria-hidden") === "true") return false;
        const closedDetails = element.closest("details:not([open])");
        return !closedDetails || element.tagName.toLowerCase() === "summary";
      });

      if (focusableElements.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      const focusIsOutside = !dialog.contains(document.activeElement);

      if (
        event.shiftKey &&
        (document.activeElement === first || focusIsOutside)
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last || focusIsOutside)
      ) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleDialogKeyDown);
    return () => {
      document.removeEventListener("keydown", handleDialogKeyDown);
      document.body.style.overflow = previousBodyOverflow;
      if (launcher?.isConnected) launcher.focus();
    };
  }, [open]);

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
      if (nextSelectedId !== selectedRunId) setPipeline(null);
      setSelectedRunId(nextSelectedId);
      if (nextSelectedId) {
        setSnapshotLoading(true);
        const nextSnapshots = await session.listSnapshots(nextSelectedId);
        if (sessionRef.current === session) setSnapshots(nextSnapshots);
      } else {
        setSnapshots([]);
        setPipeline(null);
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
    if (runId !== selectedRunId) setPipeline(null);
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
    setPipeline(execution.pipeline);
    setSnapshotLoading(false);
    setActiveTab("results");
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

  function openWorkbench() {
    setOpen(true);
    void refreshHistory();
  }

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        style={launcherStyle}
        aria-expanded={open}
        aria-controls="mnl-research-workbench"
        onClick={() => (open ? setOpen(false) : openWorkbench())}
      >
        Mystic Number Lab
        {runtimeInitialization.localDev ? " · LOCAL/DEV" : " · PRODUCTION"}
      </button>
      {open && (
        <section
          ref={dialogRef}
          id="mnl-research-workbench"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mnl-research-workbench-title"
          tabIndex={-1}
          style={panelStyle}
        >
          <header
            style={{
              display: "flex",
              flex: "0 0 auto",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              padding: "16px 24px 12px",
              borderBottom: "1px solid rgba(148, 163, 184, 0.2)",
            }}
          >
            <div>
              <div
                id="mnl-research-workbench-title"
                role="heading"
                aria-level={1}
                style={{ fontSize: 17, fontWeight: 750 }}
              >
                Mystic Number Lab
              </div>
              <div style={{ ...mutedStyle, marginTop: 3 }}>
                {runtimeInitialization.localDev
                  ? "Research workflow · Local/Dev sandbox"
                  : "Research workflow · Production"}
              </div>
              {runtimeInitialization.localDev && (
                <div style={{ ...mutedStyle, marginTop: 9 }}>
                  Research fixture: 16 kỳ tổng hợp chỉ phục vụ Local/Dev
                  workflow; không phải nguồn dữ liệu XSMB.
                </div>
              )}
            </div>
            <button
              ref={closeButtonRef}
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
              flex: "0 0 auto",
              flexWrap: "wrap",
              gap: 7,
              margin: "0 24px 14px",
              paddingTop: 12,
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

          <main
            id="mnl-research-workbench-content"
            style={{
              flex: "1 1 auto",
              minHeight: 0,
              overflowY: "auto",
              overflowX: "hidden",
              padding: "0 24px 24px",
              overscrollBehavior: "contain",
            }}
          >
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
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(190px, 1fr))",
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
                            style={{
                              color: check.ready ? "#86efac" : "#fbbf24",
                            }}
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
                        running ||
                        !runtimeInitialization.runtime
                      }
                    >
                      {running ? "Đang chạy…" : "Run production"}
                    </button>
                  )}
                  <span style={mutedStyle}>
                    {runtimeInitialization.localDev
                      ? "Local/Dev không phụ thuộc Production preflight; dữ liệu demo được lưu trong kho riêng."
                      : "Production Run đang khóa: cần verifier/composition do ứng dụng sở hữu và bằng chứng phê duyệt được xác minh."}
                  </span>
                </div>
              </div>
            )}

            {activeTab === "progress" && (
              <section style={{ display: "grid", gap: 10 }}>
                <MysticNumberLabLiveResultsPanel
                  compact
                  onDataChange={handleLiveDataChange}
                />
                <section style={cardStyle}>
                  <div style={{ fontWeight: 700, marginBottom: 8 }}>
                    Trạng thái thực thi
                  </div>
                  {selectedRun ? (
                    <>
                      <div style={{ fontSize: 14, fontWeight: 700 }}>
                        {selectedRun.experimentId}
                      </div>
                      <div style={{ marginTop: 8 }}>
                        Run: <strong>{statusLabel(selectedRun.status)}</strong>
                      </div>
                      {pipeline && (
                        <div style={{ ...mutedStyle, marginTop: 5 }}>
                          Pipeline: {pipeline.status} · Evidence level:{" "}
                          {pipeline.evidenceLevel}
                        </div>
                      )}
                      <div style={mutedStyle}>
                        Bắt đầu: {formatDate(selectedRun.startedAt)} · Kết thúc:{" "}
                        {formatDate(selectedRun.completedAt)}
                      </div>
                      <div style={{ ...mutedStyle, marginTop: 8 }}>
                        Không hiển thị phần trăm giả. Tiến trình chỉ được xác
                        định từ trạng thái run và stage evidence đã lưu.
                      </div>
                    </>
                  ) : (
                    <p style={mutedStyle}>
                      Chưa có run record. Chưa có tiến trình thực thi.
                    </p>
                  )}
                </section>
                <section style={cardStyle} aria-label="Trạng thái collector XSMB">
                  <div style={{ fontWeight: 700, marginBottom: 8 }}>
                    Collector XSMB thực tế
                  </div>
                  <div>
                    Nguồn hiện tại: <strong>{liveData.sourceMode}</strong>
                  </div>
                  {liveData.snapshot ? (
                    <div style={mutedStyle}>
                      Ngày dữ liệu: {liveData.snapshot.drawDate} ·{" "}
                      {liveData.snapshot.resultCount}/27 kết quả · Thu thập:{" "}
                      {formatDate(liveData.snapshot.fetchedAt)}
                    </div>
                  ) : (
                    <div style={mutedStyle}>
                      Ngày dữ liệu: chưa có snapshot hợp lệ · 0/27 kết quả
                    </div>
                  )}
                  <div style={mutedStyle}>
                    Lần chạy gần nhất:{" "}
                    {formatDate(liveData.collectorStatus?.lastAttemptAt)}
                    {liveData.collectorStatus &&
                    liveData.collectorStatus.attempt !== null &&
                    liveData.collectorStatus.maxAttempts !== null
                      ? ` · Lần ${liveData.collectorStatus.attempt}/${liveData.collectorStatus.maxAttempts}`
                      : liveData.collectorStatus
                        ? ""
                        : " · Chưa có status file được ghi nhận"}
                  </div>
                  {liveData.collectorStatus && (
                    <div
                      role="status"
                      style={{
                        ...mutedStyle,
                        color:
                          liveData.collectorStatus.status === "success"
                            ? "#86efac"
                            : liveData.collectorStatus.status === "failed"
                              ? "#fbbf24"
                              : "#93c5fd",
                      }}
                    >
                      Trạng thái collector:{" "}
                      {liveData.collectorStatus.status === "success"
                        ? "Thành công"
                        : liveData.collectorStatus.status === "failed"
                          ? "Thất bại"
                          : liveData.collectorStatus.status === "retrying"
                            ? "Đang retry"
                            : "Đang chạy"}
                    </div>
                  )}
                  {liveData.collectorStatus?.error && (
                    <p style={{ ...mutedStyle, color: "#fbbf24" }}>
                      Lỗi gần nhất: {liveData.collectorStatus.error}
                    </p>
                  )}
                  {liveData.sourceMode === "LIVE" ? (
                    <p style={{ ...mutedStyle, color: "#86efac" }}>
                      Đã có đủ 27 kết quả đúng ngày quay; lần chạy mới nhất
                      không ghi nhận lỗi.
                    </p>
                  ) : (
                    <p style={{ ...mutedStyle, color: "#fcd34d" }}>
                      Đang chờ dữ liệu XSMB ngày {vietnamDrawDate()}. Collector
                      chỉ chuyển sang LIVE khi snapshot đủ 27 kết quả đúng
                      ngày Việt Nam, còn mới và lần chạy mới nhất thành công.
                    </p>
                  )}
                </section>
                {pipeline && (
                  <section style={cardStyle}>
                    <div style={{ fontWeight: 700, marginBottom: 6 }}>
                      Giới hạn và kết quả pipeline
                    </div>
                    {pipeline.limitations.map((limitation, index) => (
                      <p key={index} style={mutedStyle}>
                        {limitation}
                      </p>
                    ))}
                    {pipeline.blockingQuarantineIds.length > 0 && (
                      <p style={{ ...mutedStyle, color: "#fbbf24" }}>
                        Kỳ bị quarantine:{" "}
                        {pipeline.blockingQuarantineIds.join(", ")}
                      </p>
                    )}
                  </section>
                )}
              </section>
            )}

            {activeTab === "ensemble" && (
              <MysticNumberLabEnsemblePanel
                measurements={p3Measurements}
                liveData={liveData}
              />
            )}

            {activeTab === "results" && (
              <section style={{ display: "grid", gap: 10 }}>
                <section style={cardStyle}>
                  <div style={{ fontSize: 15, fontWeight: 750 }}>
                    Nguồn run nghiên cứu đang chọn
                  </div>
                  <p style={{ ...mutedStyle, marginTop: 5 }}>
                    Khung XSMB chỉ nhận số liệu khi lotteryTypeId=xsmb và
                    regionId=north. Không dùng run DEMO, LOCAL hoặc PRODUCTION
                    từ scope khác để điền kết quả dự đoán.
                  </p>
                  {selectedRun && (
                    <div style={{ ...mutedStyle, marginTop: 5 }}>
                      {selectedRun.experimentId} ·{" "}
                      {selectedRun.dataset.lotteryTypeId} /{" "}
                      {selectedRun.dataset.regionId} ·{" "}
                      {selectedRun.dataset.drawCount} kỳ
                    </div>
                  )}
                  {pipeline && (
                    <div style={{ ...mutedStyle, marginTop: 5 }}>
                      Pipeline: <strong>{pipeline.status}</strong> · Evidence:{" "}
                      {pipeline.evidenceLevel}
                    </div>
                  )}
                </section>

                <MysticNumberLabLiveResultsPanel
                  onDataChange={handleLiveDataChange}
                />

                <IChing64ReferencePanel liveData={liveData} />

                <XSMB27ForecastPanel
                  liveData={liveData}
                  selectedRun={xsmbSelectedRun}
                  environmentMode={
                    runtimeInitialization.localDev ? "LOCAL/DEV" : "PRODUCTION"
                  }
                  sourceModeChecked={liveDataChecked}
                  researchRows={xsmbResearchRows}
                />

                <div style={{ overflowX: "auto", ...cardStyle }}>
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      fontSize: 12,
                    }}
                  >
                    <thead>
                      <tr style={{ color: "#cbd5e1", textAlign: "left" }}>
                        <th
                          style={{
                            padding: "9px 8px",
                            borderBottom: "1px solid rgba(148,163,184,0.3)",
                          }}
                        >
                          Thuật toán
                        </th>
                        <th
                          style={{
                            padding: "9px 8px",
                            borderBottom: "1px solid rgba(148,163,184,0.3)",
                          }}
                        >
                          Số đề xuất
                        </th>
                        <th
                          style={{
                            padding: "9px 8px",
                            borderBottom: "1px solid rgba(148,163,184,0.3)",
                          }}
                        >
                          Chỉ số phân tích
                        </th>
                        <th
                          style={{
                            padding: "9px 8px",
                            borderBottom: "1px solid rgba(148,163,184,0.3)",
                          }}
                        >
                          Trạng thái dữ liệu
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {algorithmRows.map((row) => (
                        <tr key={row.key} style={{ verticalAlign: "top" }}>
                          <td
                            style={{
                              padding: "10px 8px",
                              borderBottom: "1px solid rgba(148,163,184,0.18)",
                              fontWeight: 650,
                            }}
                          >
                            {row.algorithm}
                          </td>
                          <td
                            style={{
                              padding: "10px 8px",
                              borderBottom: "1px solid rgba(148,163,184,0.18)",
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            {row.proposedNumbers}
                          </td>
                          <td
                            style={{
                              padding: "10px 8px",
                              borderBottom: "1px solid rgba(148,163,184,0.18)",
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            {row.analysisMetric}
                          </td>
                          <td
                            style={{
                              padding: "10px 8px",
                              borderBottom: "1px solid rgba(148,163,184,0.18)",
                              color: "#cbd5e1",
                            }}
                          >
                            <div>{row.status}</div>
                            {row.detail && (
                              <details style={{ marginTop: 5 }}>
                                <summary
                                  style={{
                                    cursor: "pointer",
                                    color: "#93c5fd",
                                  }}
                                >
                                  Giới hạn / diễn giải
                                </summary>
                                <p style={mutedStyle}>{row.detail}</p>
                              </details>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {!selectedRun && (
                  <p style={mutedStyle}>
                    Chưa có run nghiên cứu được chọn. Hãy mở Research Setup để
                    chạy quy trình được phép hoặc chọn run trong hồ sơ kỹ thuật.
                  </p>
                )}
                {snapshotLoading && (
                  <p style={mutedStyle}>Đang đọc snapshots…</p>
                )}

                <details
                  style={cardStyle}
                  aria-label="Hồ sơ kỹ thuật dữ liệu và snapshot"
                >
                  <summary style={{ cursor: "pointer", fontWeight: 700 }}>
                    Hồ sơ kỹ thuật · Dataset, snapshot, SHA-256, JSON và lịch sử
                  </summary>
                  <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                    {selectedRun && (
                      <section>
                        <div style={{ fontWeight: 650, marginBottom: 5 }}>
                          Run / Dataset identity
                        </div>
                        <div style={mutedStyle}>
                          Run ID: {selectedRun.runId}
                        </div>
                        <div style={mutedStyle}>
                          Dataset version: {selectedRun.dataset.datasetVersion}
                        </div>
                        <div style={mutedStyle}>
                          Definition: {selectedRun.dataset.definitionVersion}
                        </div>
                        <div style={mutedStyle}>
                          Dataset hash (SHA-256):{" "}
                          {selectedRun.dataset.contentHash}
                        </div>
                      </section>
                    )}

                    <section>
                      <div style={{ fontWeight: 650, marginBottom: 7 }}>
                        Immutable snapshots · {snapshots.length}
                      </div>
                      {snapshots.map((snapshot) => (
                        <article
                          key={snapshot.snapshotId}
                          style={{ ...cardStyle, marginBottom: 8 }}
                        >
                          <div
                            style={{
                              fontWeight: 650,
                              overflowWrap: "anywhere",
                            }}
                          >
                            {snapshot.snapshotId}
                          </div>
                          <div style={mutedStyle}>
                            SHA-256: {snapshot.contentHash}
                          </div>
                          <div style={mutedStyle}>
                            Tạo lúc: {formatDate(snapshot.createdAt)}
                          </div>
                          <details style={{ marginTop: 6 }}>
                            <summary style={{ cursor: "pointer" }}>
                              Xem JSON payload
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
                      {selectedRun &&
                        !snapshotLoading &&
                        snapshots.length === 0 && (
                          <p style={mutedStyle}>
                            Run này chưa có immutable snapshot.
                          </p>
                        )}
                    </section>

                    <section>
                      <div style={{ fontWeight: 650, marginBottom: 7 }}>
                        Lịch sử run · 50 bản ghi gần nhất
                      </div>
                      {!runs.length && (
                        <p style={mutedStyle}>
                          {loading
                            ? "Đang đọc lịch sử…"
                            : "Chưa có run được lưu trong hồ sơ trình duyệt này."}
                        </p>
                      )}
                      {runs.map((run) => (
                        <button
                          key={run.runId}
                          type="button"
                          onClick={() => void selectRun(run.runId)}
                          aria-pressed={selectedRunId === run.runId}
                          style={{
                            ...cardStyle,
                            display: "block",
                            width: "100%",
                            marginBottom: 7,
                            textAlign: "left",
                            color: "#e5e7eb",
                            cursor: "pointer",
                            borderColor:
                              selectedRunId === run.runId
                                ? "#60a5fa"
                                : "rgba(148,163,184,0.22)",
                          }}
                        >
                          <strong>{run.experimentId}</strong>
                          <div style={mutedStyle}>
                            {run.dataset.lotteryTypeId} / {run.dataset.regionId}{" "}
                            · {run.dataset.drawCount} kỳ ·{" "}
                            {statusLabel(run.status)}
                          </div>
                          <div style={mutedStyle}>
                            {formatDate(run.createdAt)}
                          </div>
                        </button>
                      ))}
                    </section>
                  </div>
                </details>
              </section>
            )}
          </main>
        </section>
      )}
    </>
  );
}
