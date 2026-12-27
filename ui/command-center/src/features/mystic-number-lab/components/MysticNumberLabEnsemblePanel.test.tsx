import { createElement } from "react";
import { render } from "@testing-library/react";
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
    expect(getByText(/Entropy không tham gia/)).toBeTruthy();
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
