import { createElement } from "react";
import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { XSMBLiveResponse } from "./XSMBLiveDataContract";
import { generateXSMB27ReferenceProposals } from "./XSMB27ReferenceProposalGenerator";
import {
  XSMB27ForecastPanel,
  type XSMB27ResearchEvidenceRow,
  type XSMB27SelectedRun,
} from "./XSMB27ForecastPanel";

const selectedXSMBRun: XSMB27SelectedRun = {
  experimentId: "xsmb-descriptive-run",
  lotteryTypeId: "xsmb",
  regionId: "north",
  drawCount: 120,
};

const noLiveData: XSMBLiveResponse = {
  sourceMode: "DEMO",
  snapshot: null,
};

function liveDataForToday(): XSMBLiveResponse {
  const values = (count: number, offset: number) =>
    Array.from({ length: count }, (_, index) =>
      String(offset + index).padStart(5, "0"),
    );
  return {
    sourceMode: "LIVE",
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
        db: values(1, 12345),
        g1: values(1, 23456),
        g2: values(2, 34567),
        g3: values(6, 45670),
        g4: values(4, 56780),
        g5: values(6, 67890),
        g6: values(3, 78900),
        g7: values(4, 89000),
      },
    },
  };
}

const researchRows: readonly XSMB27ResearchEvidenceRow[] = [
  {
    methodId: "shannon-entropy",
    tierId: "special",
    analysisMetric: "4,250 bit",
    status: "16 quan sát",
  },
  {
    methodId: "cooccurrence-graph",
    tierId: "special",
    analysisMetric: "0,310",
    status: "16 kỳ",
  },
  {
    methodId: "csi",
    tierId: "special",
    analysisMetric: "0,720 / 1,000 · Tạm thời",
    status: "Chỉ số mô tả",
  },
  {
    methodId: "categorical-hmm",
    tierId: "special",
    analysisMetric: "16 quan sát · 3 trạng thái ẩn",
    status: "Tham số externally-specified",
  },
  {
    methodId: "shannon-entropy",
    tierId: "first",
    analysisMetric: "3,100 bit",
    status: "16 quan sát",
  },
  {
    methodId: "null-model",
    analysisMetric: "CHƯA CHẠY",
    status: "P4 not-run",
  },
];

describe("XSMB27ForecastPanel", () => {
  it("renders four separate XSMB targets and keeps metrics out of proposed numbers", () => {
    const { getByText, getAllByRole, container } = render(
      createElement(XSMB27ForecastPanel, {
        liveData: noLiveData,
        selectedRun: selectedXSMBRun,
        environmentMode: "LOCAL/DEV",
        sourceModeChecked: true,
        researchRows,
      }),
    );

    expect(getByText("XSMB · 4 hạng mục số tham chiếu")).toBeTruthy();
    expect(getByText("Môi trường: LOCAL/DEV")).toBeTruthy();
    expect(
      getByRole("status", { name: "Nguồn dữ liệu XSMB" }).textContent,
    ).toContain("DEMO");
    expect(getByText("1. Đề")).toBeTruthy();
    expect(getByText("2. 3 càng")).toBeTruthy();
    expect(getByText("3. Bạch thủ lô")).toBeTruthy();
    expect(getByText("4. Song thủ lô")).toBeTruthy();
    expect(getAllByRole("row").length).toBeGreaterThan(32);
    expect(
      getAllByRole("row").filter((row) =>
        row.textContent?.includes("Phân tích phổ kỳ dị đa kênh (MSSA)"),
      ).length,
    ).toBe(4);
    expect(getAllByRole("cell").length).toBeGreaterThan(32);
    expect(
      getAllByRole("row").filter((row) =>
        row.textContent?.includes("Độ hỗn loạn Shannon (SE)"),
      ).length,
    ).toBe(4);
    expect(
      getAllByRole("row").filter((row) =>
        row.textContent?.includes("Đồ thị đồng xuất hiện (CoG)"),
      ).length,
    ).toBe(4);
    expect(
      getAllByRole("row").filter((row) =>
        row.textContent?.includes("Chỉ số cấu trúc tổng hợp (CSI v1)"),
      ).length,
    ).toBe(4);
    expect(
      getAllByRole("row").filter((row) =>
        row.textContent?.includes("Mô hình Markov ẩn phân loại (HMM)"),
      ).length,
    ).toBe(4);
    expect(getByText("4,250 bit")).toBeTruthy();
    expect(getByText("0,310")).toBeTruthy();
    expect(getByText("0,720 / 1,000 · Tạm thời")).toBeTruthy();

    const proposedCells = Array.from(
      container.querySelectorAll('[data-field="proposed-number"]'),
    );
    expect(proposedCells.length).toBe(40);
    expect(
      proposedCells.filter((cell) => cell.textContent === "CHỜ XSMB LIVE"),
    ).toHaveLength(4);
    expect(
      proposedCells.filter((cell) => cell.textContent === "—"),
    ).toHaveLength(36);
    expect(
      proposedCells.every((cell) => !/\d+\.\d{3}/.test(cell.textContent ?? "")),
    ).toBe(true);
    expect(getAllByRole("columnheader", { name: "Số đề xuất" })).toHaveLength(
      4,
    );
    expect(
      getAllByRole("columnheader", { name: "Chỉ số phân tích" }),
    ).toHaveLength(4);
  });

  it("does not expose a source label before the snapshot check returns", () => {
    const { getByText, getByRole, queryByRole } = render(
      createElement(XSMB27ForecastPanel, {
        liveData: noLiveData,
        selectedRun: selectedXSMBRun,
        environmentMode: "LOCAL/DEV",
        sourceModeChecked: true,
        sourceModeChecked: false,
        researchRows,
      }),
    );

    expect(getByText("Môi trường: LOCAL/DEV")).toBeTruthy();
    expect(
      getByRole("status", { name: "Kiểm tra nguồn dữ liệu XSMB" }).textContent,
    ).toContain("Đang kiểm tra snapshot");
    expect(queryByRole("status", { name: "Nguồn dữ liệu XSMB" })).toBeNull();
  });

  it("shows the first-prize two-digit target only when the option is enabled", () => {
    const { getByRole, getByText, getAllByRole, queryByText } = render(
      createElement(XSMB27ForecastPanel, {
        liveData: noLiveData,
        selectedRun: selectedXSMBRun,
        environmentMode: "LOCAL/DEV",
        sourceModeChecked: true,
        researchRows,
      }),
    );

    expect(queryByText("Đề Giải Nhất")).toBeNull();
    fireEvent.click(
      getByRole("checkbox", {
        name: "Hiển thị tùy chọn 2 số cuối Giải Nhất",
      }),
    );

    expect(getByText("Đề Giải Nhất")).toBeTruthy();
    expect(getByText("3,100 bit")).toBeTruthy();
    expect(
      getAllByRole("cell").filter((cell) =>
        cell.textContent?.includes("LOCAL/DEV · P3 mô tả, không sinh số"),
      ).length,
    ).toBeGreaterThan(0);
  });

  it("rejects analysis evidence from a run outside the XSMB scope", () => {
    const { getByText, container, queryByText } = render(
      createElement(XSMB27ForecastPanel, {
        liveData: noLiveData,
        selectedRun: {
          ...selectedXSMBRun,
          lotteryTypeId: "mnl-local-dev-lottery",
        },
        environmentMode: "LOCAL/DEV",
        sourceModeChecked: true,
        researchRows,
      }),
    );

    expect(
      getByText(
        "Run hiện tại không thuộc scope XSMB miền Bắc (lotteryTypeId=xsmb, regionId=north); không gắn metrics của miền khác vào kết quả.",
      ),
    ).toBeTruthy();
    expect(queryByText("4,250 bit")).toBeNull();
    const proposedCells = Array.from(
      container.querySelectorAll('[data-field="proposed-number"]'),
    );
    expect(
      proposedCells.filter((cell) => cell.textContent === "CHỜ XSMB LIVE"),
    ).toHaveLength(4);
    expect(
      proposedCells.filter((cell) => cell.textContent === "—"),
    ).toHaveLength(proposedCells.length - 4);
  });

  it("rejects a non-northern region even when the lottery type is XSMB", () => {
    const { getByText, queryByText } = render(
      createElement(XSMB27ForecastPanel, {
        liveData: noLiveData,
        selectedRun: {
          ...selectedXSMBRun,
          regionId: "south",
        },
        environmentMode: "LOCAL/DEV",
        sourceModeChecked: true,
        researchRows,
      }),
    );

    expect(
      getByText(
        "Run hiện tại không thuộc scope XSMB miền Bắc (lotteryTypeId=xsmb, regionId=north); không gắn metrics của miền khác vào kết quả.",
      ),
    ).toBeTruthy();
    expect(queryByText("4,250 bit")).toBeNull();
  });

  it("reports insufficient data when no run is selected", () => {
    const { getByText, container } = render(
      createElement(XSMB27ForecastPanel, {
        liveData: noLiveData,
        selectedRun: null,
        environmentMode: "LOCAL/DEV",
        sourceModeChecked: true,
        researchRows: [],
      }),
    );

    expect(
      getByText("CHƯA ĐỦ DỮ LIỆU: chưa có run XSMB để hiển thị."),
    ).toBeTruthy();
    const proposedCells = Array.from(
      container.querySelectorAll('[data-field="proposed-number"]'),
    );
    expect(
      proposedCells.filter((cell) => cell.textContent === "CHỜ XSMB LIVE"),
    ).toHaveLength(4);
    expect(
      proposedCells.filter((cell) => cell.textContent === "—"),
    ).toHaveLength(proposedCells.length - 4);
  });

  it("renders all four generated numbers only from a current validated LIVE snapshot", () => {
    const liveData = liveDataForToday();
    const now = new Date("2026-12-27T12:00:00.000Z");
    const generated = generateXSMB27ReferenceProposals(liveData, now);
    expect(generated.status).toBe("ready");
    if (generated.status !== "ready") return;

    const { container } = render(
      createElement(XSMB27ForecastPanel, {
        liveData,
        now,
        selectedRun: selectedXSMBRun,
        environmentMode: "PRODUCTION",
        sourceModeChecked: true,
        researchRows,
      }),
    );
    expect(getByText("Môi trường: PRODUCTION")).toBeTruthy();
    expect(
      getByRole("status", { name: "Nguồn dữ liệu XSMB" }).textContent,
    ).toContain("LIVE");
    const proposalCells = Array.from(
      container.querySelectorAll(
        'tr[data-method-id="uniform-reference"] [data-field="proposed-number"]',
      ),
      (cell) => cell.textContent,
    );
    expect(proposalCells).toEqual([
      generated.proposals.values.de,
      generated.proposals.values.threeCang,
      generated.proposals.values.bachThu,
      generated.proposals.values.songThu.join(" · "),
    ]);
    expect(proposalCells[0]).toMatch(/^\d{2}$/);
    expect(proposalCells[1]).toMatch(/^\d{3}$/);
    expect(proposalCells[2]).toMatch(/^\d{2}$/);
    expect(proposalCells[3]).toMatch(/^\d{2} · \d{2}$/);
    expect(container.textContent).toContain(
      "mẫu tham chiếu giả ngẫu nhiên, không phải dự báo",
    );
    expect(container.textContent).not.toContain("Chưa phát hành dự báo");
  });
});
