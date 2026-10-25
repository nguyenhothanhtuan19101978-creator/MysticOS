import type { TempleAdaptiveResponseState } from "./TempleAdaptiveResponseContract";

class TempleAdaptiveResponseLayer {
  evaluate(
    surfaceId: string,

    action: string,
  ): TempleAdaptiveResponseState {
    switch (action) {
      case "OPEN":
        return {
          surfaceId,

          response: "ACTIVE",

          reason: "surface opened",
        };

      case "FOCUS":
        return {
          surfaceId,

          response: "FOCUS",

          reason: "surface focused",
        };

      case "SELECT":
        return {
          surfaceId,

          response: "SELECTED",

          reason: "surface selected",
        };

      default:
        return {
          surfaceId,

          response: "IDLE",

          reason: "no interaction",
        };
    }
  }
}

export const templeAdaptiveResponseLayer = new TempleAdaptiveResponseLayer();
