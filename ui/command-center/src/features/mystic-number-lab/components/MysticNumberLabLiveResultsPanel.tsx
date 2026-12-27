import { useEffect, useState } from "react";
import type { XSMBLiveResponse, XSMBTierId } from "./XSMBLiveDataContract";

export interface MysticNumberLabLiveResultsPanelProps {
  readonly onDataChange?: (data: XSMBLiveResponse) => void;
  readonly compact?: boolean;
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
  compact = false,
}: MysticNumberLabLiveResultsPanelProps = {}) {
  const [data, setData] = useState<XSMBLiveResponse | null>(null);
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const response = await fetch(
          "/__mysticos/mystic-number-lab/xsmb-live-data",
          { cache: "no-store" },
        );
        const next = (await response.json()) as XSMBLiveResponse;
        const sourceModeIsValid =
          typeof next === "object" &&
          next !== null &&
          !Array.isArray(next) &&
          (next.sourceMode === "LIVE" ||
            next.sourceMode === "LOCAL" ||
            next.sourceMode === "DEMO") &&
          (next.sourceMode === "DEMO"
            ? next.snapshot === null
            : typeof next.snapshot === "object" &&
              next.snapshot !== null &&
              !Array.isArray(next.snapshot)) &&
          (next.collectorStatus === undefined ||
            next.collectorStatus === null ||
            (typeof next.collectorStatus === "object" &&
              ["running", "retrying", "success", "failed"].includes(
                next.collectorStatus.status,
              )));
        if (!sourceModeIsValid) {
          throw new Error(
            "XSMB endpoint returned an invalid source classification.",
          );
        }
        if (
          !response.ok &&
          !(response.status === 404 && next.sourceMode === "DEMO")
        ) {
          throw new Error(
            `Local XSMB data endpoint returned HTTP ${response.status}.`,
          );
        }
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
        // Keep the last endpoint classification; environment or transport errors
        // must not manufacture a new XSMB source label.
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
    if (data) onDataChange?.(data);
  }, [data, onDataChange]);

  const snapshot = data?.snapshot ?? null;
  const xsmbSourceMode = data?.sourceMode;
  if (compact) return null;
  return (
    <section
      aria-label="Kết quả XSMB thực tế từ bộ thu local"
      style={panelStyle}
    >
      <header>
        <div style={{ fontSize: 16, fontWeight: 800 }}>
          Kết quả XSMB · Dữ liệu thu thập
        </div>
        {xsmbSourceMode ? (
          <div
            role="status"
            aria-label={xsmbSourceMode}
            style={{
              marginTop: 7,
              fontSize: 12,
              fontWeight: 800,
              color:
                xsmbSourceMode === "LIVE"
                  ? "#86efac"
                  : xsmbSourceMode === "LOCAL"
                    ? "#fcd34d"
                    : "#cbd5e1",
            }}
          >
            {xsmbSourceMode}{" "}
            {xsmbSourceMode === "LIVE"
              ? "· API mới nhất đã qua kiểm tra cấu trúc"
              : xsmbSourceMode === "LOCAL"
                ? "· Snapshot local gần nhất; collector có thể đã lỗi hoặc dữ liệu đã cũ"
                : "· Chưa có snapshot local hợp lệ"}
          </div>
        ) : (
          <div
            role="status"
            aria-label="Kiểm tra nguồn dữ liệu XSMB"
            style={{ ...mutedStyle, marginTop: 7 }}
          >
            Đang kiểm tra snapshot xsmb-latest.json…
          </div>
        )}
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
