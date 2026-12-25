
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";

vi.mock("../../../command-center/surfaces/MysticCommandSurface", () => ({
  MysticCommandSurface: () =>
    createElement("div", { "data-testid": "command-surface-stub" }),
}));

vi.mock("../../consultation/CouncilConsultationSurface", () => ({
  CouncilConsultationSurface: () =>
    createElement("div", { "data-testid": "consultation-surface-stub" }),
}));

vi.mock("../../../../features/shared-notes/components/SharedNotesFeature", () => ({
  SharedNotesFeature: () =>
    createElement("button", { "data-testid": "shared-notes-launcher-stub" }, "Ghi Chú Chung"),
}));

vi.mock("../../../../features/mystic-number-lab/components/MysticNumberLabResearchWorkbench", () => ({
  MysticNumberLabResearchWorkbench: () =>
    createElement("button", { "data-testid": "mnl-research-workbench-stub" }, "Mystic Number Lab · Research"),
}));

vi.mock("../../../../features/mystic-number-lab/components/MysticNumberLabRunArchiveFeature", () => ({
  MysticNumberLabRunArchiveFeature: () =>
    createElement("button", { "data-testid": "mnl-archive-launcher-stub" }, "Mystic Number Lab · Archive"),
}));

import { SpatialTempleShellSurface } from "../SpatialTempleShellSurface";

describe("SpatialTempleShellSurface pointer layering", () => {
  it("keeps Council Consultation below the command header interaction area", () => {
    const { container } = render(
      createElement(SpatialTempleShellSurface),
    );

    const commandLayer = container.querySelector(
      '[data-command-surface-layer="true"]',
    ) as HTMLElement | null;

    const consultationLayer = container.querySelector(
      '[data-council-consultation-layer="true"]',
    ) as HTMLElement | null;

    expect(commandLayer).not.toBeNull();
    expect(consultationLayer).not.toBeNull();
    expect(container.querySelector('[data-testid="shared-notes-launcher-stub"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="mnl-archive-launcher-stub"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="mnl-research-workbench-stub"]')).not.toBeNull();

    // The consultation panel must not cover the command header.
    expect(consultationLayer!.style.top).toBe("84px");

    // Preserve the existing pointer ownership architecture.
    expect(commandLayer!.style.pointerEvents).toBe("none");
    expect(consultationLayer!.style.pointerEvents).toBe("auto");
    expect(consultationLayer!.style.zIndex).toBe("30");
  });
});
