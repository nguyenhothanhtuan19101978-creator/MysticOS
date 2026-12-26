import { createElement } from "react";
import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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
        selectedRun: selectedXSMBRun,
        sourceMode: "LOCAL",
        researchRows,
      }),
    );

    expect(getByText("Kết quả dự đoán XSMB · 27 lô")).toBeTruthy();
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
    expect(proposedCells.length).toBe(36);
    expect(
      proposedCells.filter(
        (cell) => cell.textContent === "Chưa phát hành dự báo",
      ),
    ).toHaveLength(9);
    expect(
      proposedCells.filter((cell) => cell.textContent === "CHƯA ĐỦ DỮ LIỆU"),
    ).toHaveLength(27);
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

  it("shows the first-prize two-digit target only when the option is enabled", () => {
    const { getByRole, getByText, getAllByRole, queryByText } = render(
      createElement(XSMB27ForecastPanel, {
        selectedRun: selectedXSMBRun,
        sourceMode: "DEMO",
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
        cell.textContent?.includes("DEMO · Chưa phát hành dự báo"),
      ).length,
    ).toBeGreaterThan(0);
  });

  it("rejects analysis evidence from a run outside the XSMB scope", () => {
    const { getByText, container, queryByText } = render(
      createElement(XSMB27ForecastPanel, {
        selectedRun: {
          ...selectedXSMBRun,
          lotteryTypeId: "mnl-local-dev-lottery",
        },
        sourceMode: "DEMO",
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
      proposedCells.every((cell) => cell.textContent === "CHƯA ĐỦ DỮ LIỆU"),
    ).toBe(true);
  });

  it("rejects a non-northern region even when the lottery type is XSMB", () => {
    const { getByText, queryByText } = render(
      createElement(XSMB27ForecastPanel, {
        selectedRun: {
          ...selectedXSMBRun,
          regionId: "south",
        },
        sourceMode: "LOCAL",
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
        selectedRun: null,
        sourceMode: "LOCAL",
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
      proposedCells.every((cell) => cell.textContent === "CHƯA ĐỦ DỮ LIỆU"),
    ).toBe(true);
  });
});
