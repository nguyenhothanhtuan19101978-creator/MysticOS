import { useMemo, useState } from "react";
import type { P3MeasurementAdapterBundle } from "../research/P3MeasurementAdapterContract";
import type { XSMBLiveResponse } from "./XSMBLiveDataContract";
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
}: MysticNumberLabEnsemblePanelProps) {
  const [selectedSeriesKey, setSelectedSeriesKey] = useState("");
  const [weights, setWeights] = useState<LayeredEnsembleWeights>(() => ({
    ...DEFAULT_LAYERED_ENSEMBLE_WEIGHTS,
  }));
  const [ichingEnabled, setIChingEnabled] = useState(false);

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
