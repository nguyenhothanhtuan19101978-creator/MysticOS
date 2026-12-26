import { useState } from "react";

export type XSMB27MethodId =
  | "shannon-entropy"
  | "cooccurrence-graph"
  | "csi"
  | "tir"
  | "categorical-hmm"
  | "mssa"
  | "null-model"
  | "walk-forward"
  | "conformal";

export interface XSMB27ResearchEvidenceRow {
  readonly methodId: XSMB27MethodId;
  readonly tierId?: string;
  readonly analysisMetric: string;
  readonly status: string;
  readonly detail?: string;
}

export interface XSMB27SelectedRun {
  readonly experimentId: string;
  readonly lotteryTypeId: string;
  readonly regionId: string;
  readonly drawCount: number;
}

export interface XSMB27ForecastPanelProps {
  readonly selectedRun: XSMB27SelectedRun | null;
  readonly sourceMode: "DEMO" | "LOCAL" | "PRODUCTION";
  readonly researchRows: readonly XSMB27ResearchEvidenceRow[];
}

const METHODS: readonly {
  readonly id: XSMB27MethodId;
  readonly label: string;
  readonly family: "tier" | "context" | "validation";
}[] = [
  {
    id: "shannon-entropy",
    label: "Độ hỗn loạn Shannon (SE)",
    family: "tier",
  },
  {
    id: "cooccurrence-graph",
    label: "Đồ thị đồng xuất hiện (CoG)",
    family: "tier",
  },
  {
    id: "csi",
    label: "Chỉ số cấu trúc tổng hợp (CSI v1)",
    family: "tier",
  },
  {
    id: "tir",
    label: "Cộng hưởng thông tin tô-pô (TIR v0)",
    family: "context",
  },
  {
    id: "categorical-hmm",
    label: "Mô hình Markov ẩn phân loại (HMM)",
    family: "tier",
  },
  {
    id: "mssa",
    label: "Phân tích phổ kỳ dị đa kênh (MSSA)",
    family: "tier",
  },
  {
    id: "null-model",
    label: "Kiểm định mô hình rỗng (Null-model)",
    family: "validation",
  },
  {
    id: "walk-forward",
    label: "Kiểm định cuốn chiếu (Walk-forward)",
    family: "validation",
  },
  {
    id: "conformal",
    label: "Kiểm định Conformal",
    family: "validation",
  },
];

const panelStyle = {
  display: "grid",
  gap: 12,
  padding: 14,
  border: "1px solid rgba(96, 165, 250, 0.42)",
  borderRadius: 12,
  background: "rgba(15, 23, 42, 0.82)",
};

const cardStyle = {
  minWidth: 0,
  padding: 12,
  border: "1px solid rgba(148, 163, 184, 0.24)",
  borderRadius: 10,
  background: "rgba(30, 41, 59, 0.62)",
};

const mutedStyle = {
  color: "#94a3b8",
  fontSize: 12,
  lineHeight: 1.55,
};

const cellStyle = {
  padding: "8px 7px",
  borderBottom: "1px solid rgba(148, 163, 184, 0.16)",
  textAlign: "left" as const,
  verticalAlign: "top" as const,
};

interface ForecastTarget {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly tierId?: string;
  readonly supportsTwoDigitEvidence: boolean;
  readonly missingDataReason: string;
}

const SPECIAL_TWO_DIGIT_TARGET: ForecastTarget = {
  id: "special-two-digit",
  title: "1. Đề",
  description: "2 số cuối Giải Đặc Biệt",
  tierId: "special",
  supportsTwoDigitEvidence: true,
  missingDataReason:
    "Run chưa có phép đo P3 cho tier Giải Đặc Biệt của đúng scope XSMB.",
};

const FIRST_TWO_DIGIT_TARGET: ForecastTarget = {
  id: "first-two-digit",
  title: "Đề Giải Nhất",
  description: "2 số cuối Giải Nhất · tùy chọn",
  tierId: "first",
  supportsTwoDigitEvidence: true,
  missingDataReason:
    "Run chưa có phép đo P3 cho tier Giải Nhất của đúng scope XSMB.",
};

const THREE_DIGIT_TARGET: ForecastTarget = {
  id: "special-three-digit",
  title: "2. 3 càng",
  description: "3 số cuối Giải Đặc Biệt",
  supportsTwoDigitEvidence: false,
  missingDataReason:
    "CHƯA ĐỦ DỮ LIỆU: P3 hiện dùng phép chiếu hai chữ số; candidate XSMB có đủ năm chữ số ở parser vẫn pending_review, chưa phải kết quả đã xác thực để lập chuỗi 3 càng.",
};

const SINGLE_LO_TARGET: ForecastTarget = {
  id: "single-lo",
  title: "3. Bạch thủ lô",
  description: "1 số duy nhất trong tập 27 lô",
  supportsTwoDigitEvidence: false,
  missingDataReason:
    "CHƯA ĐỦ DỮ LIỆU: schema XSMB mô tả 27 kết quả thuộc 8 giải, nhưng candidate parser còn pending_review; chưa có chuỗi 27 lô đã xác thực và phân phối dự báo theo từng ứng viên.",
};

const DOUBLE_LO_TARGET: ForecastTarget = {
  id: "double-lo",
  title: "4. Song thủ lô",
  description: "1 cặp số trong tập 27 lô",
  supportsTwoDigitEvidence: false,
  missingDataReason:
    "CHƯA ĐỦ DỮ LIỆU: chưa có tập 27 lô từ các kỳ XSMB đã xác thực và phân phối dự báo theo từng cặp ứng viên.",
};

function isXSMBScope(lotteryTypeId: string, regionId: string): boolean {
  return (
    lotteryTypeId.trim().toLowerCase() === "xsmb" &&
    regionId.trim().toLowerCase() === "north"
  );
}

function matchingEvidence(
  rows: readonly XSMB27ResearchEvidenceRow[],
  methodId: XSMB27MethodId,
  tierId: string | undefined,
): readonly XSMB27ResearchEvidenceRow[] {
  return rows.filter((row) => {
    if (row.methodId !== methodId) return false;
    if (
      methodId === "tir" ||
      methodId === "null-model" ||
      methodId === "walk-forward" ||
      methodId === "conformal"
    ) {
      return row.tierId === undefined;
    }
    return row.tierId === tierId;
  });
}

function formatMetric(
  matches: readonly XSMB27ResearchEvidenceRow[],
  target: ForecastTarget,
  selectedRun: XSMB27SelectedRun | null,
  scopeIsXSMB: boolean,
): string {
  if (!selectedRun || !scopeIsXSMB) return "CHƯA ĐỦ DỮ LIỆU";
  if (!target.supportsTwoDigitEvidence) return "CHƯA ĐỦ DỮ LIỆU";
  if (matches.length === 0) return "CHƯA ĐỦ DỮ LIỆU";
  return matches.map((row) => row.analysisMetric).join(" · ");
}

function formatDetail(
  matches: readonly XSMB27ResearchEvidenceRow[],
  target: ForecastTarget,
  selectedRun: XSMB27SelectedRun | null,
  scopeIsXSMB: boolean,
): string {
  if (!selectedRun) {
    return "Chưa có run nghiên cứu được chọn.";
  }
  if (!scopeIsXSMB) {
    return (
      "Không tái sử dụng số liệu ngoài miền. lotteryTypeId hiện tại: " +
      selectedRun.lotteryTypeId +
      "; yêu cầu lotteryTypeId=xsmb và regionId=north."
    );
  }
  if (!target.supportsTwoDigitEvidence) return target.missingDataReason;
  if (matches.length === 0) return target.missingDataReason;
  return matches
    .map((row) => [row.status, row.detail].filter(Boolean).join(" "))
    .join(" ");
}

function ResultTable({
  target,
  selectedRun,
  sourceMode,
  researchRows,
}: {
  readonly target: ForecastTarget;
  readonly selectedRun: XSMB27SelectedRun | null;
  readonly sourceMode: "DEMO" | "LOCAL" | "PRODUCTION";
  readonly researchRows: readonly XSMB27ResearchEvidenceRow[];
}) {
  const scopeIsXSMB =
    selectedRun !== null &&
    isXSMBScope(selectedRun.lotteryTypeId, selectedRun.regionId);
  const canPublishTarget =
    selectedRun !== null && scopeIsXSMB && target.supportsTwoDigitEvidence;
  const proposalText = canPublishTarget
    ? "Chưa phát hành dự báo"
    : "CHƯA ĐỦ DỮ LIỆU";

  return (
    <section
      aria-label={target.title + " · " + target.description}
      style={cardStyle}
    >
      <div style={{ fontWeight: 750, fontSize: 14 }}>{target.title}</div>
      <div style={{ ...mutedStyle, marginTop: 3, marginBottom: 9 }}>
        {target.description}
      </div>
      <div style={{ overflowX: "auto" }}>
        <table
          style={{
            width: "100%",
            minWidth: 660,
            borderCollapse: "collapse",
            fontSize: 12,
          }}
        >
          <thead>
            <tr style={{ color: "#cbd5e1" }}>
              <th style={cellStyle}>Thuật toán</th>
              <th style={cellStyle}>Số đề xuất</th>
              <th style={cellStyle}>Chỉ số phân tích</th>
              <th style={cellStyle}>Trạng thái dữ liệu</th>
            </tr>
          </thead>
          <tbody>
            {METHODS.map((method) => {
              const matches = matchingEvidence(
                researchRows,
                method.id,
                target.tierId,
              );
              const metric = formatMetric(
                matches,
                target,
                selectedRun,
                scopeIsXSMB,
              );
              const detail = formatDetail(
                matches,
                target,
                selectedRun,
                scopeIsXSMB,
              );
              const status = !selectedRun
                ? "CHƯA ĐỦ DỮ LIỆU"
                : !scopeIsXSMB
                  ? sourceMode + " · scope không phải XSMB"
                  : canPublishTarget
                    ? sourceMode + " · Chưa phát hành dự báo"
                    : sourceMode + " · CHƯA ĐỦ DỮ LIỆU";

              return (
                <tr key={method.id}>
                  <td style={{ ...cellStyle, fontWeight: 650 }}>
                    {method.label}
                  </td>
                  <td
                    data-field="proposed-number"
                    style={{ ...cellStyle, fontVariantNumeric: "tabular-nums" }}
                  >
                    {proposalText}
                  </td>
                  <td
                    style={{ ...cellStyle, fontVariantNumeric: "tabular-nums" }}
                  >
                    {metric}
                  </td>
                  <td style={{ ...cellStyle, color: "#cbd5e1" }}>
                    <div>{status}</div>
                    <div style={{ ...mutedStyle, marginTop: 3 }}>{detail}</div>
                    {method.family === "validation" && (
                      <div style={{ ...mutedStyle, marginTop: 3 }}>
                        P4 hiện là kiểm định nghiên cứu tổng quát, chưa phải
                        đánh giá dự báo XSMB theo mục tiêu này.
                      </div>
                    )}
                    {method.family === "context" && (
                      <div style={{ ...mutedStyle, marginTop: 3 }}>
                        TIR v0 ở P3 giữ trạng thái chưa chấm điểm; không tạo thứ
                        hạng hoặc số dự báo.
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function XSMB27ForecastPanel({
  selectedRun,
  sourceMode,
  researchRows,
}: XSMB27ForecastPanelProps) {
  const [includeFirstPrize, setIncludeFirstPrize] = useState(false);
  const scopeIsXSMB =
    selectedRun !== null &&
    isXSMBScope(selectedRun.lotteryTypeId, selectedRun.regionId);

  return (
    <section aria-label="Khung kết quả dự đoán XSMB 27 lô" style={panelStyle}>
      <header>
        <div style={{ fontSize: 16, fontWeight: 800 }}>
          Kết quả dự đoán XSMB · 27 lô
        </div>
        <p style={{ ...mutedStyle, marginTop: 5 }}>
          Mỗi hạng mục hiển thị riêng Số đề xuất, Chỉ số phân tích và Trạng thái
          dữ liệu. Chỉ nhận số liệu khi run khai báo lotteryTypeId=xsmb và
          regionId=north. Tập 27 lô tương ứng 27 kết quả thuộc 8 giải; dữ liệu
          parser phải qua review trước khi thành kết quả đã xác thực.
        </p>
        {selectedRun ? (
          <div style={{ ...mutedStyle, marginTop: 5 }}>
            Run: {selectedRun.experimentId} · Scope: {selectedRun.lotteryTypeId}{" "}
            · {selectedRun.regionId} · {selectedRun.drawCount} kỳ · {sourceMode}
          </div>
        ) : (
          <div style={{ ...mutedStyle, marginTop: 5 }}>
            Chưa có run nghiên cứu được chọn.
          </div>
        )}
        {!scopeIsXSMB && (
          <p role="status" style={{ color: "#fbbf24", fontSize: 12 }}>
            {selectedRun
              ? "Run hiện tại không thuộc scope XSMB miền Bắc (lotteryTypeId=xsmb, regionId=north); không gắn metrics của miền khác vào kết quả."
              : "CHƯA ĐỦ DỮ LIỆU: chưa có run XSMB để hiển thị."}
          </p>
        )}
      </header>

      <ResultTable
        target={SPECIAL_TWO_DIGIT_TARGET}
        selectedRun={selectedRun}
        sourceMode={sourceMode}
        researchRows={researchRows}
      />

      <section style={cardStyle}>
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            cursor: "pointer",
            fontSize: 13,
            fontWeight: 650,
          }}
        >
          <input
            type="checkbox"
            checked={includeFirstPrize}
            onChange={(event) =>
              setIncludeFirstPrize(event.currentTarget.checked)
            }
          />
          Hiển thị tùy chọn 2 số cuối Giải Nhất
        </label>
        {includeFirstPrize && (
          <div style={{ marginTop: 10 }}>
            <ResultTable
              target={FIRST_TWO_DIGIT_TARGET}
              selectedRun={selectedRun}
              sourceMode={sourceMode}
              researchRows={researchRows}
            />
          </div>
        )}
      </section>

      <ResultTable
        target={THREE_DIGIT_TARGET}
        selectedRun={selectedRun}
        sourceMode={sourceMode}
        researchRows={researchRows}
      />

      <ResultTable
        target={SINGLE_LO_TARGET}
        selectedRun={selectedRun}
        sourceMode={sourceMode}
        researchRows={researchRows}
      />

      <ResultTable
        target={DOUBLE_LO_TARGET}
        selectedRun={selectedRun}
        sourceMode={sourceMode}
        researchRows={researchRows}
      />
    </section>
  );
}
