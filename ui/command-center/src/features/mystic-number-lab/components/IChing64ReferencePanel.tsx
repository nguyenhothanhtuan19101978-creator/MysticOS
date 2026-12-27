import { deriveIChing64FromXSMBLive } from "./IChing64HexagramEngine";
import type { XSMBLiveResponse } from "./XSMBLiveDataContract";

export interface IChing64ReferencePanelProps {
  readonly liveData: XSMBLiveResponse;
}

const panelStyle = {
  display: "grid",
  gap: 12,
  padding: 14,
  border: "1px solid rgba(192, 132, 252, 0.42)",
  borderRadius: 12,
  background: "rgba(30, 20, 46, 0.72)",
};

const cardStyle = {
  display: "grid",
  gap: 6,
  padding: 12,
  border: "1px solid rgba(192, 132, 252, 0.28)",
  borderRadius: 9,
  background: "rgba(88, 28, 135, 0.12)",
};

const mutedStyle = {
  color: "#c4b5fd",
  fontSize: 12,
  lineHeight: 1.6,
};

export function IChing64ReferencePanel({
  liveData,
}: IChing64ReferencePanelProps) {
  const derivation = deriveIChing64FromXSMBLive(liveData);

  return (
    <section
      aria-label="Kinh Dịch · tham chiếu theo hệ quy chiếu 64 quẻ"
      style={panelStyle}
    >
      <header>
        <div style={{ fontSize: 16, fontWeight: 800 }}>
          Kinh Dịch · I-Ching 64 quẻ
        </div>
        <div style={{ ...mutedStyle, marginTop: 4 }}>
          P3 độc lập · Tham chiếu theo hệ quy chiếu Kinh Dịch, Bát quái Phục Hy
          và mã nhị phân sáu hào.
        </div>
        <p style={mutedStyle}>
          Đây là phép ánh xạ tham chiếu nội bộ từ ngày Gregorian, giải Đặc Biệt
          và giải Nhất. Không phải dự báo, phân phối xác suất hay khuyến nghị
          đặt cược; không sử dụng Uniform Reference v1 hoặc các phép đo HMM,
          MSSA, Entropy.
        </p>
      </header>

      {derivation.status === "blocked" ? (
        <div role="status" style={{ ...mutedStyle, color: "#fcd34d" }}>
          <strong>CHỜ XSMB LIVE</strong>
          <div>{derivation.reason}</div>
        </div>
      ) : (
        <>
          <div style={mutedStyle}>
            Ngày quay: {derivation.input.drawDate} · ĐB:{" "}
            {derivation.input.specialPrize} · G1: {derivation.input.firstPrize}
          </div>
          <div style={cardStyle} role="group" aria-label="Quẻ Chủ">
            <strong>Quẻ Chủ</strong>
            <div>
              Thượng quái: {derivation.primary.upperTrigram.symbol}{" "}
              {derivation.primary.upperTrigram.name} (
              {derivation.primary.upperTrigram.chineseName}) ·{" "}
              {derivation.primary.upperTrigram.lineBitsBottomToTop}
            </div>
            <div>
              Hạ quái: {derivation.primary.lowerTrigram.symbol}{" "}
              {derivation.primary.lowerTrigram.name} (
              {derivation.primary.lowerTrigram.chineseName}) ·{" "}
              {derivation.primary.lowerTrigram.lineBitsBottomToTop}
            </div>
            <div>
              Mã 6 bit (hào 1 → hào 6):{" "}
              <strong>{derivation.primary.lineBitsBottomToTop}</strong>
            </div>
            <div>
              Thứ tự nhị phân: {derivation.primary.binaryOrder}/64 · Chỉ số hệ
              nhị phân, không phải số thứ tự Chu Dịch/King Wen.
            </div>
          </div>

          <div style={cardStyle}>
            <strong>
              Hào động: {derivation.movingLine}/6 · đếm từ dưới lên
            </strong>
            <div>
              Quy ước: mod1(n, 8) ánh xạ 0 về 8; mod1(n, 6) ánh xạ 0 về 6.
            </div>
          </div>

          <div style={cardStyle} role="group" aria-label="Quẻ Biến">
            <strong>Quẻ Biến</strong>
            <div>
              Thượng quái: {derivation.changed.upperTrigram.symbol}{" "}
              {derivation.changed.upperTrigram.name} (
              {derivation.changed.upperTrigram.chineseName}) ·{" "}
              {derivation.changed.upperTrigram.lineBitsBottomToTop}
            </div>
            <div>
              Hạ quái: {derivation.changed.lowerTrigram.symbol}{" "}
              {derivation.changed.lowerTrigram.name} (
              {derivation.changed.lowerTrigram.chineseName}) ·{" "}
              {derivation.changed.lowerTrigram.lineBitsBottomToTop}
            </div>
            <div>
              Mã 6 bit (hào 1 → hào 6):{" "}
              <strong>{derivation.changed.lineBitsBottomToTop}</strong>
            </div>
            <div>
              Thứ tự nhị phân: {derivation.changed.binaryOrder}/64 · Chỉ số hệ
              nhị phân, không phải số thứ tự Chu Dịch/King Wen.
            </div>
          </div>

          <div style={mutedStyle}>
            Công thức tham chiếu: N = năm + tháng + ngày; Thượng = mod1(N + ĐB,
            8); Hạ = mod1(N + G1, 8); Hào động = mod1(N + ĐB + G1, 6). Quẻ Biến
            đảo đúng một bit tại hào động.
          </div>
        </>
      )}
    </section>
  );
}
