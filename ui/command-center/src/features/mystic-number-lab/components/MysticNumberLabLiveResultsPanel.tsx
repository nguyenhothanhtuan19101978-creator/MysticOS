import { useEffect, useState } from "react";

export type XSMBLiveSourceMode = "LIVE" | "LOCAL" | "DEMO";
export type XSMBXSMBTierId = "db" | "g1" | "g2" | "g3" | "g4" | "g5" | "g6" | "g7";
export interface XSMBLiveXSMBLiveSnapshot {
  readonly schemaVersion: 1;
  readonly source: "LIVE";
  readonly sourceUrl: string;
  readonly resultCount: 27;
  readonly drawDate: string;
  readonly fetchedAt: string;
  readonly contentHash: string;
  readonly provider: "XoSoVN";
  readonly results: Readonly<Record<XSMBXSMBTierId, readonly string[]>>;
}
export interface XSMBXSMBLiveResponse {
  readonly sourceMode: XSMBLiveSourceMode;
  readonly snapshot: XSMBLiveXSMBLiveSnapshot | null;
}
export interface MysticNumberLabLiveResultsPanelProps {
  readonly onDataChange?: (data: XSMBXSMBLiveResponse) => void;
}
const TIER_LABELS: readonly { id: XSMBTierId; label: string }[] = [
  { id: "db", label: "Đặc biệt" },
  { id: "g1", label: "Giải nhất" },
  { id: "g2", label: "Giải nhì" },
  { id: "g3", label: "Giải ba" },
  { id: "g4", label: "Giải tư" },
  { id: "g5", label: "Giải năm" },
  { id: "g6", label: "Giải sáu" },
  { id: "g7", label: "Giải bảy" },
];
const panelStyle = {
  display: "grid",
  gap: 10,
  padding: 14,
  border: "1px solid rgba(96,165,250,.42)",
  borderRadius: 12,
  background: "rgba(15,23,42,.82)",
};
const mutedStyle = { color: "#94a3b8", fontSize: 12, lineHeight: 1.55 };

function formatDate(value: string): string {
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp)
    ? new Date(timestamp).toLocaleString("vi-VN")
    : value;
}

export function MysticNumberLabLiveResultsPanel({
  onDataChange,
}: MysticNumberLabLiveResultsPanelProps = {}) {
  const [data, setData] = useState<XSMBLiveResponse>({
    sourceMode: "DEMO",
    snapshot: null,
  });
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const response = await fetch(
          "/__mysticos/mystic-number-lab/xsmb-live-data",
          { cache: "no-store" },
        );
        if (!response.ok)
          throw new Error(
            `Local XSMB data endpoint returned HTTP ${response.status}.`,
          );
        const next = (await response.json()) as XSMBLiveResponse;
        if (!active) return;
        setData(next);
        setLoadError("");
      } catch (error) {
        if (!active) return;
        setLoadError(
          error instanceof Error
            ? error.message
            : "Không đọc được dữ liệu XSMB local.",
        );
        setData((current) =>
          current.snapshot
            ? { ...current, sourceMode: "LOCAL" }
            : { sourceMode: "DEMO", snapshot: null },
        );
      }
    };
    void refresh();
    const timer = setInterval(() => void refresh(), 60_000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);
  useEffect(() => {
    onDataChange?.(data);
  }, [data, onDataChange]);

  const snapshot = data.snapshot;
  const sourceMode = snapshot ? data.sourceMode : "DEMO";
  return (
    <section
      aria-label="Kết quả XSMB thực tế từ bộ thu local"
      style={panelStyle}
    >
      <header>
        <div style={{ fontSize: 16, fontWeight: 800 }}>
          Kết quả XSMB · Dữ liệu thu thập
        </div>
        <div
          role="status"
          aria-label={sourceMode}
          style={{
            marginTop: 7,
            fontSize: 12,
            fontWeight: 800,
            color:
              sourceMode === "LIVE"
                ? "#86efac"
                : sourceMode === "LOCAL"
                  ? "#fcd34d"
                  : "#cbd5e1",
          }}
        >
          {sourceMode}{" "}
          {sourceMode === "LIVE"
            ? "· API mới nhất đã qua kiểm tra cấu trúc"
            : sourceMode === "LOCAL"
              ? "· XSMBLiveSnapshot local gần nhất; collector có thể đã lỗi hoặc dữ liệu đã cũ"
              : "· Chưa có snapshot local hợp lệ"}
        </div>
        {snapshot && (
          <div style={{ ...mutedStyle, marginTop: 5 }}>
            Ngày quay: {snapshot.drawDate} · Cập nhật:{" "}
            {formatDate(snapshot.fetchedAt)}
          </div>
        )}
        <div style={mutedStyle}>
          Nguồn dữ liệu: Xổ Số VN · LIVE chỉ biểu thị đã tải và vượt validation
          cấu trúc, không phải xác nhận độc lập từ đơn vị xổ số.
        </div>
        {loadError && (
          <div role="status" style={{ ...mutedStyle, color: "#fbbf24" }}>
            {loadError}
          </div>
        )}
      </header>
      {snapshot ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 8,
          }}
        >
          {TIER_LABELS.map((tier) => (
            <section
              key={tier.id}
              style={{
                padding: 10,
                border: "1px solid rgba(148,163,184,.2)",
                borderRadius: 8,
              }}
            >
              <div style={{ fontWeight: 750, marginBottom: 6 }}>
                {tier.label} · {snapshot.results[tier.id].length}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {snapshot.results[tier.id].map((value, index) => (
                  <span
                    key={tier.id + "-" + index}
                    style={{
                      padding: "4px 7px",
                      borderRadius: 5,
                      background: "rgba(51,65,85,.8)",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {value}
                  </span>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <p style={mutedStyle}>
          Không có dữ liệu XSMB local hợp lệ. Bộ dữ liệu DEMO hiện có không được
          trình bày như kết quả xổ số thật.
        </p>
      )}
    </section>
  );
}
