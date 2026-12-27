import { createElement } from "react";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { XSMBLiveResponse } from "./XSMBLiveDataContract";
import { IChing64ReferencePanel } from "./IChing64ReferencePanel";

function createLiveData(
  sourceMode: XSMBLiveResponse["sourceMode"] = "LIVE",
): XSMBLiveResponse {
  return {
    sourceMode,
    snapshot: {
      schemaVersion: 1,
      source: "LIVE",
      sourceUrl: "https://api.xosovnm.net/api/live/today?region=mien-bac",
      resultCount: 27,
      drawDate: "2026-12-27",
      fetchedAt: "2026-12-27T11:00:00.000Z",
      contentHash: "sha256:" + "a".repeat(64),
      provider: "XoSoVN",
      results: {
        db: ["12345"],
        g1: ["67890"],
        g2: ["11111", "22222"],
        g3: ["33333", "44444", "55555", "66666", "77777", "88888"],
        g4: ["11111", "22222", "33333", "44444"],
        g5: ["11111", "22222", "33333", "44444", "55555", "66666"],
        g6: ["11111", "22222", "33333"],
        g7: ["11111", "22222", "33333", "44444"],
      },
    },
  };
}

describe("IChing64ReferencePanel", () => {
  it("renders the primary hexagram, moving line and changed hexagram from LIVE DB/G1", () => {
    const { getByRole, getByText, container } = render(
      createElement(IChing64ReferencePanel, {
        liveData: createLiveData(),
      }),
    );

    expect(
      getByRole("region", {
        name: "Kinh Dịch · tham chiếu theo hệ quy chiếu 64 quẻ",
      }),
    ).toBeTruthy();
    expect(getByText("Quẻ Chủ")).toBeTruthy();
    expect(getByText("Hào động: 4/6 · đếm từ dưới lên")).toBeTruthy();
    expect(getByText("Quẻ Biến")).toBeTruthy();
    expect(container.textContent).toContain("ĐB: 12345");
    expect(container.textContent).toContain("G1: 67890");
    expect(container.textContent).toContain("101110");
    expect(container.textContent).toContain("101010");
    expect(container.textContent).toContain(
      "Tham chiếu theo hệ quy chiếu Kinh Dịch",
    );
    expect(container.textContent).not.toContain("dự báo xác suất");
  });

  it("blocks LOCAL and DEMO data even when a snapshot is present", () => {
    for (const sourceMode of ["LOCAL", "DEMO"] as const) {
      const { getByText, unmount } = render(
        createElement(IChing64ReferencePanel, {
          liveData: createLiveData(sourceMode),
        }),
      );

      expect(getByText("CHỜ XSMB LIVE")).toBeTruthy();
      expect(getByText(/Chỉ cho phép nguồn XSMB LIVE/)).toBeTruthy();
      unmount();
    }
  });

  it("blocks snapshots without one five-digit DB and G1 result", () => {
    const liveData = createLiveData();
    const snapshot = liveData.snapshot;
    if (!snapshot) throw new Error("Fixture snapshot missing.");
    const malformed = {
      ...liveData,
      snapshot: {
        ...snapshot,
        results: {
          ...snapshot.results,
          g1: [],
        },
      },
    } as XSMBLiveResponse;
    const { getByText } = render(
      createElement(IChing64ReferencePanel, { liveData: malformed }),
    );

    expect(getByText("CHỜ XSMB LIVE")).toBeTruthy();
    expect(getByText(/Cần đúng một kết quả năm chữ số/)).toBeTruthy();
  });
});
