import { describe, expect, it } from "vitest";

import { RealityConsciousCommandRuntime } from "../../../src/ui/mystic-space/render3d/runtime/RealityConsciousCommandRuntime";

describe("Reality Conscious World Command", () => {
  it("creates world command", () => {
    const runtime = new RealityConsciousCommandRuntime();

    const result = runtime.create({
      type: "energy-shift",

      target: "temple",

      intensity: 0.8,
    });

    expect(result.approved).toBe(true);
  });
});
