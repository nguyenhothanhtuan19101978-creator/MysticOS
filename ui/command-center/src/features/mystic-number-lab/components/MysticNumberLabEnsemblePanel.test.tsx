import { createElement } from "react";
import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { XSMBLiveResponse } from "./XSMBLiveDataContract";
import { MysticNumberLabEnsemblePanel } from "./MysticNumberLabEnsemblePanel";

const demoData: XSMBLiveResponse = {
  sourceMode: "DEMO",
  snapshot: null,
};

describe("MysticNumberLabEnsemblePanel", () => {
  it("renders as a separate research-only panel and starts with w_iching equal to zero", () => {
    const { getByRole, getByText } = render(
      createElement(MysticNumberLabEnsemblePanel, {
        measurements: null,
        liveData: demoData,
      }),
    );

    expect(
      getByRole("region", { name: "Layered Ensemble Pipeline" }),
    ).toBeTruthy();
    expect(getByText("NGHIÊN CỨU / CHƯA QUA KIỂM ĐỊNH P4")).toBeTruthy();

    const toggle = getByRole("checkbox", {
      name: "Bật kênh Kinh Dịch",
    }) as HTMLInputElement;
    const slider = getByRole("slider", {
      name: "Trọng số Kinh Dịch",
    }) as HTMLInputElement;

    expect(toggle.checked).toBe(false);
    expect(slider.value).toBe("0");
    expect(slider.disabled).toBe(true);
    expect(getByText(/ch.ng minh nh.n qu./i)).toBeTruthy();
  });

  it("renders independent Conformal and Cross-Station diagnostic channels", () => {
    const { getByRole, getByText, getAllByText } = render(
      createElement(MysticNumberLabEnsemblePanel, {
        measurements: null,
        liveData: demoData,
      }),
    );

    expect(
      getByRole("region", { name: "Independent P3/P4 diagnostics" }),
    ).toBeTruthy();
    expect(getByRole("region", { name: "Conformal Prediction" })).toBeTruthy();
    expect(
      getByRole("region", { name: "Cross-Station Lag Correlation" }),
    ).toBeTruthy();
    expect(getByText("FAIL-CLOSED")).toBeTruthy();
    expect(getByText(/ch.ng minh nh.n qu./i)).toBeTruthy();

    const confidence90 = getByRole("button", { name: "90%" });
    expect(confidence90.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(confidence90);
    expect(confidence90.getAttribute("aria-pressed")).toBe("true");

    expect(getAllByText("insufficient_sample")).toHaveLength(3);
    expect(getByText(/ch.ng minh nh.n qu./i)).toBeTruthy();
  });

  it("renders independent P3/P4 diagnostic channels inside Ensemble", () => {
    const { getByRole } = render(
      createElement(MysticNumberLabEnsemblePanel, {
        measurements: null,
        liveData: demoData,
      }),
    );

    expect(
      getByRole("region", { name: "Independent P3/P4 diagnostics" }),
    ).toBeTruthy();
    expect(getByRole("region", { name: "Conformal Prediction" })).toBeTruthy();
    expect(
      getByRole("region", { name: "Cross-Station Lag Correlation" }),
    ).toBeTruthy();
  });

  it("does not create number suggestions when there is no P3 score source", () => {
    const { getByText } = render(
      createElement(MysticNumberLabEnsemblePanel, {
        measurements: null,
        liveData: demoData,
      }),
    );

    expect(getByText("Bạch thủ · top 1 Ensemble")).toBeTruthy();
    expect(getByText("Song thủ · cạnh Graph mạnh nhất")).toBeTruthy();
    expect(
      getByText(
        "Chưa thể xếp hạng: cần ít nhất một kênh có dữ liệu hợp lệ và trọng số dương.",
      ),
    ).toBeTruthy();
  });
});
