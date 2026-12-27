import { useMemo, useState } from "react";
import type { P3MeasurementAdapterBundle } from "../research/P3MeasurementAdapterContract";
import type { XSMBLiveResponse } from "./XSMBLiveDataContract";
import type { ConformalCandidate } from "../research/ConformalPrediction";
import { createLiveConformalPredictionSet } from "../research/LiveConformalPrediction";
import {
  calculateCrossStationLagCorrelation,
  type CrossStationLagResult,
  type CrossStationProjectionSource,
} from "../research/CrossStationLagCorrelation";
import { deriveIChing64FromXSMBLive } from "./IChing64HexagramEngine";
import {
  buildLayeredEnsembleScores,
  DEFAULT_LAYERED_ENSEMBLE_WEIGHTS,
  LAYERED_ENSEMBLE_CHANNELS,
  selectStrongestGraphPair,
  type LayeredEnsembleChannel,
  type LayeredEnsembleWeights,
} from "./MysticNumberLabEnsembleScoring";

export interface MysticNumberLabEnsemblePanelProps {
  readonly measurements: P3MeasurementAdapterBundle | null;
  readonly liveData: XSMBLiveResponse;
  readonly conformalCalibrationScores?: readonly number[] | null;
  readonly conformalCandidates?: readonly ConformalCandidate[] | null;
  readonly crossStationSources?: {
    readonly earlyStation: CrossStationProjectionSource;
    readonly xsmb: CrossStationProjectionSource;
    readonly symbol: string;
    readonly lags?: readonly number[];
    readonly minimumSampleSize?: number;
  } | null;
}

interface SeriesOption {
  readonly key: string;
  readonly stationId: string;
  readonly tierId: string;
}

const panelStyle = {
  display: "grid",
  gap: 12,
  padding: 14,
  border: "1px solid rgba(96, 165, 250, 0.35)",
  borderRadius: 12,
  background: "rgba(15, 23, 42, 0.78)",
  color: "#e5e7eb",
};

const cardStyle = {
  padding: 12,
  border: "1px solid rgba(148, 163, 184, 0.22)",
  borderRadius: 9,
  background: "rgba(30, 41, 59, 0.65)",
};

const mutedStyle = {
  color: "#94a3b8",
  fontSize: 12,
  lineHeight: 1.55,
};

const channelLabels: Record<LayeredEnsembleChannel, string> = {
  mssa: "MSSA · tái dựng 100 kênh",
  hmm: "HMM · profile ký hiệu có điều kiện",
  graph: "Co-occurrence Graph · node strength",
  iching: "Kinh Dịch · I-Ching reference",
};

function makeSeriesKey(stationId: string, tierId: string): string {
  return JSON.stringify([stationId, tierId]);
}

function formatNumber(value: number, digits = 3): string {
  return new Intl.NumberFormat("vi-VN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    useGrouping: false,
  }).format(value);
}

export function MysticNumberLabEnsemblePanel({
  measurements,
  liveData,
  conformalCalibrationScores = null,
  conformalCandidates = null,
  crossStationSources = null,
}: MysticNumberLabEnsemblePanelProps) {
  const [selectedSeriesKey, setSelectedSeriesKey] = useState("");
  const [weights, setWeights] = useState<LayeredEnsembleWeights>(() => ({
    ...DEFAULT_LAYERED_ENSEMBLE_WEIGHTS,
  }));
  const [ichingEnabled, setIChingEnabled] = useState(false);
  const [conformalConfidence, setConformalConfidence] = useState<0.8 | 0.9>(
    0.8,
  );

  const conformalDiagnostic = useMemo(
    () =>
      createLiveConformalPredictionSet({
        source: liveData,
        evaluationId: "mnl-ensemble-live-conformal",
        version: "1.0.0",
        confidenceLevel: conformalConfidence,
        calibrationScores: conformalCalibrationScores,
        candidates: conformalCandidates,
      }),
    [
      liveData,
      conformalConfidence,
      conformalCalibrationScores,
      conformalCandidates,
    ],
  );

  const crossStationDiagnostic = useMemo(() => {
    if (!crossStationSources) return null;

    try {
      return {
        status: "ready" as const,
        result: calculateCrossStationLagCorrelation({
          ...crossStationSources,
          lags: crossStationSources.lags ?? [0, 1, 2],
        }),
      };
    } catch (cause) {
      return {
        status: "blocked" as const,
        reason:
          cause instanceof Error
            ? cause.message
            : "Cross-station source validation failed.",
      };
    }
  }, [crossStationSources]);

  const seriesOptions = useMemo(() => {
    const options = new Map<string, SeriesOption>();
    const add = (item: { stationId: string; tierId: string }) => {
      const key = makeSeriesKey(item.stationId, item.tierId);
      options.set(key, {
        key,
        stationId: item.stationId,
        tierId: item.tierId,
      });
    };

    for (const item of measurements?.csi ?? []) add(item);
    for (const item of measurements?.mssa ?? []) add(item);
    for (const item of measurements?.hmm ?? []) add(item);
    for (const item of measurements?.cooccurrenceGraph ?? []) add(item);

    return [...options.values()].sort(
      (left, right) =>
        left.stationId.localeCompare(right.stationId) ||
        left.tierId.localeCompare(right.tierId),
    );
  }, [measurements]);

  const activeSeriesKey = seriesOptions.some(
    (item) => item.key === selectedSeriesKey,
  )
    ? selectedSeriesKey
    : (seriesOptions[0]?.key ?? "");

  const selectedSeries = seriesOptions.find(
    (item) => item.key === activeSeriesKey,
  );

  const selectedCsi = selectedSeries
    ? measurements?.csi.find(
        (item) =>
          item.stationId === selectedSeries.stationId &&
          item.tierId === selectedSeries.tierId,
      )
    : undefined;

  const selectedMssa = selectedSeries
    ? measurements?.mssa?.find(
        (item) =>
          item.stationId === selectedSeries.stationId &&
          item.tierId === selectedSeries.tierId,
      )
    : undefined;

  const selectedHmm = selectedSeries
    ? measurements?.hmm.find(
        (item) =>
          item.stationId === selectedSeries.stationId &&
          item.tierId === selectedSeries.tierId,
      )
    : undefined;

  const selectedGraph = selectedSeries
    ? measurements?.cooccurrenceGraph?.find(
        (item) =>
          item.stationId === selectedSeries.stationId &&
          item.tierId === selectedSeries.tierId,
      )
    : undefined;

  const mssaReconstruction =
    selectedMssa?.result.reconstruction[
      selectedMssa.result.reconstruction.length - 1
    ];

  const ichingDerivation = useMemo(
    () => deriveIChing64FromXSMBLive(liveData),
    [liveData],
  );

  const readyIChing =
    ichingDerivation.status === "ready" ? ichingDerivation : null;

  const scoring = useMemo(
    () =>
      buildLayeredEnsembleScores({
        mssaReconstruction,
        hmmMeasurement: selectedHmm,
        graphNodes: selectedGraph?.result.nodes,
        iching: readyIChing,
        weights,
        ichingEnabled,
      }),
    [
      mssaReconstruction,
      selectedHmm,
      selectedGraph,
      readyIChing,
      weights,
      ichingEnabled,
    ],
  );

  const graphPair = selectStrongestGraphPair(selectedGraph?.result.edges);
  const entropy = selectedCsi?.result.componentVector.symbolicEntropy;

  const controlChannels = LAYERED_ENSEMBLE_CHANNELS.filter(
    (channel) => channel !== "iching",
  );

  const crossStationRows: readonly CrossStationLagResult[] =
    crossStationDiagnostic?.status === "ready"
      ? crossStationDiagnostic.result.results
      : crossStationDiagnostic?.status === "blocked"
        ? []
        : [0, 1, 2].map((lagWindows) => ({
            lagWindows,
            pairedWindowCount: 0,
            correlation: null,
            status: "insufficient_sample",
            reason:
              "No paired South/Central and XSMB source projections are bound.",
          }));

  return (
    <section aria-label="Layered Ensemble Pipeline" style={panelStyle}>
      <header style={{ display: "grid", gap: 7 }}>
        <div style={{ fontSize: 18, fontWeight: 800 }}>
          Layered Ensemble Pipeline
        </div>
        <div
          role="status"
          style={{
            width: "fit-content",
            padding: "5px 9px",
            borderRadius: 6,
            border: "1px solid rgba(251, 191, 36, 0.55)",
            color: "#fcd34d",
            fontSize: 11,
            fontWeight: 800,
          }}
        >
          NGHIÊN CỨU / CHƯA QUA KIỂM ĐỊNH P4
        </div>
        <p style={mutedStyle}>
          Đây là bảng điểm nghiên cứu để quan sát cách các kênh mô tả kết hợp
          với nhau. Điểm không phải xác suất trúng thưởng, không phải khuyến
          nghị đặt cược và không thay thế kiểm định P4.
        </p>
      </header>

      <section style={cardStyle}>
        <label
          htmlFor="mnl-ensemble-series"
          style={{ display: "block", fontWeight: 700, marginBottom: 7 }}
        >
          Chuỗi dữ liệu đang phân tích · không gộp đài/hạng
        </label>
        <select
          id="mnl-ensemble-series"
          aria-label="Chuỗi đài / hạng"
          value={activeSeriesKey}
          disabled={seriesOptions.length === 0}
          onChange={(event) => setSelectedSeriesKey(event.currentTarget.value)}
          style={{
            width: "100%",
            padding: 9,
            borderRadius: 7,
            color: "#e5e7eb",
            background: "#0f172a",
            border: "1px solid rgba(148, 163, 184, 0.4)",
          }}
        >
          {seriesOptions.length === 0 ? (
            <option value="">Chưa có P3 station/tier measurements</option>
          ) : (
            seriesOptions.map((item) => (
              <option key={item.key} value={item.key}>
                {item.stationId} · {item.tierId}
              </option>
            ))
          )}
        </select>
        {selectedSeries && (
          <div style={{ ...mutedStyle, marginTop: 7 }}>
            Scope: {selectedSeries.stationId} / {selectedSeries.tierId}
            {selectedCsi && (
              <>
                {" · "}
                Window {selectedCsi.provenance.window.startInclusive}–
                {selectedCsi.provenance.window.endExclusive}
              </>
            )}
          </div>
        )}
      </section>

      <section
        aria-label="Independent P3/P4 diagnostics"
        style={{ display: "grid", gap: 9 }}
      >
        <div style={{ fontWeight: 750 }}>
          Independent P3/P4 diagnostics � kh�ng tham gia Ensemble scoring
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 9,
          }}
        >
          <section aria-label="Conformal Prediction" style={cardStyle}>
            <div style={{ fontWeight: 750 }}>
              Conformal Prediction � t?p ?ng vi�n
            </div>
            <p style={mutedStyle}>
              M?c tin c?y di?u ch?nh alpha c?a ph�p hi?u chu?n; kh�ng ph?i x�c
              su?t tr�ng thu?ng.
            </p>
            <div
              role="group"
              aria-label="Conformal confidence level"
              style={{ display: "flex", gap: 7 }}
            >
              {[0.8, 0.9].map((level) => (
                <button
                  key={level}
                  type="button"
                  aria-pressed={conformalConfidence === level}
                  onClick={() => setConformalConfidence(level as 0.8 | 0.9)}
                  style={{
                    padding: "6px 11px",
                    borderRadius: 7,
                    border: "1px solid rgba(96, 165, 250, 0.5)",
                    color: "#e5e7eb",
                    background:
                      conformalConfidence === level ? "#1d4ed8" : "#263449",
                    cursor: "pointer",
                  }}
                >
                  {Math.round(level * 100)}%
                </button>
              ))}
            </div>
            <div
              role="status"
              style={{
                marginTop: 10,
                color:
                  conformalDiagnostic.status === "ready"
                    ? "#86efac"
                    : "#fbbf24",
                fontWeight: 800,
                fontSize: 12,
              }}
            >
              {conformalDiagnostic.status === "ready" ? "READY" : "FAIL-CLOSED"}
            </div>
            {conformalDiagnostic.status === "ready" ? (
              <div style={{ marginTop: 6 }}>
                <div style={{ fontVariantNumeric: "tabular-nums" }}>
                  T?p ?ng vi�n: {conformalDiagnostic.predictionSet.setSize} /{" "}
                  {conformalDiagnostic.predictionSet.candidateCount}
                </div>
                <div style={mutedStyle}>
                  Ngu?ng:{" "}
                  {conformalDiagnostic.predictionSet.threshold === null
                    ? "8 (b?o th?)"
                    : formatNumber(conformalDiagnostic.predictionSet.threshold)}
                </div>
                {conformalDiagnostic.predictionSet.selectedCandidates.map(
                  (candidate) => (
                    <div key={candidate.candidateId} style={mutedStyle}>
                      {candidate.label} � score{" "}
                      {formatNumber(candidate.nonconformityScore)}
                    </div>
                  ),
                )}
                <div style={{ ...mutedStyle, marginTop: 6 }}>
                  Coverage claim:{" "}
                  {conformalDiagnostic.predictionSet.coverageClaim ===
                  "no-formal-coverage-claim"
                    ? "kh�ng c� formal coverage claim"
                    : "marginal under exchangeability"}
                </div>
              </div>
            ) : (
              <p style={{ ...mutedStyle, overflowWrap: "anywhere" }}>
                Chua th? t?o t?p ?ng vi�n: {conformalDiagnostic.reason}
              </p>
            )}
            <p style={{ ...mutedStyle, marginBottom: 0 }}>
              Exchangeability = not-assumed m?c d?nh. Kh�ng c� formal coverage
              khi chua c� gi? d?nh exchangeability. Kh�ng t? t?o calibration
              scores ho?c candidate scores khi ngu?n chua cung c?p.
            </p>
          </section>

          <section aria-label="Cross-Station Lag Correlation" style={cardStyle}>
            <div style={{ fontWeight: 750 }}>Cross-Station Lag Correlation</div>
            <p style={mutedStyle}>
              South/Central ? XSMB � c?a s? gh�p theo ng�y quay.
            </p>
            {crossStationDiagnostic?.status === "blocked" && (
              <p role="alert" style={{ ...mutedStyle, color: "#fbbf24" }}>
                Source b? ch?n: {crossStationDiagnostic.reason}
              </p>
            )}
            <div style={{ overflowX: "auto" }}>
              <table
                aria-label="Cross-station lag diagnostics"
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: 12,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                <thead>
                  <tr style={{ color: "#cbd5e1", textAlign: "left" }}>
                    <th style={{ padding: 6 }}>Lag</th>
                    <th style={{ padding: 6 }}>C?p m?u</th>
                    <th style={{ padding: 6 }}>Correlation</th>
                    <th style={{ padding: 6 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {crossStationRows.map((row) => (
                    <tr key={row.lagWindows}>
                      <td
                        style={{ padding: 6, borderTop: "1px solid #334155" }}
                      >
                        {row.lagWindows}
                      </td>
                      <td
                        style={{ padding: 6, borderTop: "1px solid #334155" }}
                      >
                        {row.pairedWindowCount}
                      </td>
                      <td
                        style={{ padding: 6, borderTop: "1px solid #334155" }}
                      >
                        {row.correlation === null
                          ? "�"
                          : formatNumber(row.correlation)}
                      </td>
                      <td
                        style={{
                          padding: 6,
                          borderTop: "1px solid #334155",
                          color: row.status === "ready" ? "#86efac" : "#fbbf24",
                        }}
                      >
                        {row.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={{ ...mutedStyle, marginBottom: 0 }}>
              {crossStationDiagnostic?.status === "ready"
                ? crossStationDiagnostic.result.limitations.join(" ")
                : "Chua c� c?p P4 source projection South/Central v� XSMB du?c bind; kh�ng c� h? s? d? hi?n th?. Khi thi?u m?u, gi? insufficient_sample. Tuong quan kh�ng ch?ng minh nh�n qu? v� kh�ng tham gia b? ph�t h�nh d? b�o."}
            </p>
          </section>
        </div>
      </section>

      <section
        aria-label="Entropy noise indicator"
        style={{
          ...cardStyle,
          borderColor: "rgba(251, 191, 36, 0.45)",
        }}
      >
        <div style={{ fontWeight: 750 }}>Entropy · chỉ báo độ nhiễu chung</div>
        {entropy ? (
          <div style={{ marginTop: 5, fontVariantNumeric: "tabular-nums" }}>
            {formatNumber(entropy.rawValue)} bit · chuẩn hóa{" "}
            {formatNumber(entropy.normalizedValue)} / 1 · {entropy.sampleSize}{" "}
            quan sát
          </div>
        ) : (
          <div style={{ ...mutedStyle, marginTop: 5 }}>
            Chưa có phép đo Entropy hợp lệ cho chuỗi đang chọn.
          </div>
        )}
        <p style={{ ...mutedStyle, marginBottom: 0 }}>
          Entropy không tham gia tổng điểm; chỉ cảnh báo mức phân tán/nhiễu mô
          tả. Không tham gia tổng điểm, không chọn Bạch thủ/Song thủ và chưa có
          ngưỡng cảnh báo được hiệu chuẩn P4.
        </p>
      </section>

      <section style={cardStyle}>
        <div style={{ fontWeight: 750, marginBottom: 9 }}>
          Trọng số các kênh điểm · tổng trọng số hữu hiệu = 1
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: 12,
          }}
        >
          {controlChannels.map((channel) => (
            <div key={channel} style={{ display: "grid", gap: 5 }}>
              <label
                htmlFor={"mnl-ensemble-weight-" + channel}
                style={{ fontSize: 12, fontWeight: 700 }}
              >
                {channelLabels[channel]}
              </label>
              <input
                id={"mnl-ensemble-weight-" + channel}
                aria-label={"Trọng số " + channelLabels[channel]}
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={weights[channel]}
                onChange={(event) =>
                  setWeights((current) => ({
                    ...current,
                    [channel]: Number(event.currentTarget.value),
                  }))
                }
              />
              <div style={mutedStyle}>
                Cấu hình {weights[channel].toFixed(2)} · hữu hiệu{" "}
                {scoring.normalizedWeights[channel].toFixed(3)} ·{" "}
                {scoring.availableChannels.includes(channel)
                  ? "có dữ liệu"
                  : "thiếu kênh"}
              </div>
            </div>
          ))}

          <div style={{ display: "grid", gap: 5 }}>
            <label style={{ fontSize: 12, fontWeight: 700 }}>
              {channelLabels.iching}
            </label>
            <label style={{ ...mutedStyle, display: "flex", gap: 7 }}>
              <input
                type="checkbox"
                aria-label="Bật kênh Kinh Dịch"
                checked={ichingEnabled}
                onChange={(event) =>
                  setIChingEnabled(event.currentTarget.checked)
                }
              />
              Bật kênh tham chiếu độc lập
            </label>
            <input
              id="mnl-ensemble-weight-iching"
              aria-label="Trọng số Kinh Dịch"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={weights.iching}
              disabled={!ichingEnabled}
              onChange={(event) =>
                setWeights((current) => ({
                  ...current,
                  iching: Number(event.currentTarget.value),
                }))
              }
            />
            <div style={mutedStyle}>
              w_iching = {weights.iching.toFixed(2)} · hữu hiệu{" "}
              {scoring.normalizedWeights.iching.toFixed(3)} ·{" "}
              {readyIChing ? "có dữ liệu LIVE" : "chưa có LIVE hợp lệ"}
            </div>
            {!ichingEnabled && (
              <div style={{ color: "#c4b5fd", fontSize: 11 }}>
                Kênh đang tách biệt; mặc định w_iching = 0.
              </div>
            )}
          </div>
        </div>

        <div style={{ ...mutedStyle, marginTop: 10 }}>
          Kênh thiếu dữ liệu bị loại khỏi phép phối và các trọng số còn lại được
          chuẩn hóa lại. Không thay dữ liệu thiếu bằng điểm giả.
        </div>
      </section>

      <section
        aria-label="Ensemble reference outputs"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: 9,
        }}
      >
        <div style={cardStyle}>
          <div style={mutedStyle}>Bạch thủ · top 1 Ensemble</div>
          <div style={{ fontSize: 24, fontWeight: 850, marginTop: 5 }}>
            {scoring.ranked[0]?.symbol ?? "—"}
          </div>
          <div style={mutedStyle}>
            {scoring.ranked[0]
              ? "Điểm nghiên cứu " + formatNumber(scoring.ranked[0].score)
              : "Chưa có kênh đủ trọng số để xếp hạng."}
          </div>
        </div>

        <div style={cardStyle}>
          <div style={mutedStyle}>Song thủ · cạnh Graph mạnh nhất</div>
          <div style={{ fontSize: 24, fontWeight: 850, marginTop: 5 }}>
            {graphPair ? graphPair.numbers.join(" · ") : "—"}
          </div>
          <div style={mutedStyle}>
            {graphPair
              ? "Edge weight " +
                graphPair.weight +
                " · normalized " +
                formatNumber(graphPair.normalizedWeight)
              : "Graph chưa có cạnh hợp lệ; không tự thay bằng top 2 Ensemble."}
          </div>
        </div>
      </section>

      <section style={cardStyle}>
        <div style={{ fontWeight: 750, marginBottom: 5 }}>
          Bảng xếp hạng 00–99
        </div>
        <div style={mutedStyle}>
          S(n) = tổng wᵢ × zᵢ(n). Mỗi zᵢ được chuẩn hóa min–max trong [0,1]. Đây
          là thứ hạng điểm tham chiếu, không phải xác suất.
        </div>
        <div style={{ ...mutedStyle, marginTop: 5 }}>
          MSSA: reconstruction cuối · HMM: phân phối ký hiệu có điều kiện từ
          tham số ngoài · Graph: node strength · I-Ching: độ tương đồng sáu hào.
          Entropy không được cộng vào S(n).
        </div>

        <div style={{ overflowX: "auto", maxHeight: 620, marginTop: 9 }}>
          <table
            aria-label="Bảng xếp hạng 00 đến 99"
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: 12,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <thead>
              <tr style={{ textAlign: "left", color: "#cbd5e1" }}>
                <th style={{ padding: 8 }}>Hạng</th>
                <th style={{ padding: 8 }}>Số</th>
                <th style={{ padding: 8 }}>Điểm Ensemble</th>
              </tr>
            </thead>
            <tbody>
              {scoring.ranked.length > 0 ? (
                scoring.ranked.map((row) => (
                  <tr key={row.symbol}>
                    <td style={{ padding: 7, borderTop: "1px solid #334155" }}>
                      {row.rank}
                    </td>
                    <td
                      style={{
                        padding: 7,
                        borderTop: "1px solid #334155",
                        fontWeight: row.rank <= 2 ? 800 : 500,
                      }}
                    >
                      {row.symbol}
                    </td>
                    <td style={{ padding: 7, borderTop: "1px solid #334155" }}>
                      {formatNumber(row.score, 4)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} style={{ padding: 12, color: "#fcd34d" }}>
                    Chưa thể xếp hạng: cần ít nhất một kênh có dữ liệu hợp lệ và
                    trọng số dương.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedHmm && (
        <p style={mutedStyle}>
          HMM parameter set: {selectedHmm.parameterSetId}@
          {selectedHmm.parameterSetVersion} · {selectedHmm.parameterSource}.
          Không huấn luyện, không tự thay tham số và chưa có xác nhận lợi thế dự
          báo ngoài mẫu.
        </p>
      )}

      {ichingDerivation.status === "blocked" && (
        <p style={{ ...mutedStyle, color: "#fcd34d" }}>
          Kênh Kinh Dịch chưa khả dụng: {ichingDerivation.reason}
        </p>
      )}
    </section>
  );
}
