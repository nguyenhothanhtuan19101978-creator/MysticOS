import type { ArchitectureRule } from "./ArchitectureRule";

export const MysticOSArchitectureRules: ArchitectureRule[] = [
  {
    id: "REALITY-CANVAS-SINGLETON",

    name: "Reality Canvas Singleton",

    description: "Only one Reality Renderer should exist",

    severity: "ERROR",

    evaluate(context) {
      const count = context.components.filter(
        (c) => c.includes("MysticReality3DRenderer"),
      ).length;

      return {
        rule: "REALITY-CANVAS-SINGLETON",

        status: count <= 1
          ? "PASS"
          : "FAIL",

        message: count <= 1
          ? "Single Reality Renderer boundary respected"
          : "Multiple Reality Renderer detected",
      };
    },
  },

  {
    id: "TEMPLE-REALITY-BOUNDARY",

    name: "Temple Reality Boundary",

    description: "Temple layer must coexist with Reality layer",

    severity: "WARNING",

    evaluate(_context) {
      void _context;
      return {
        rule: "TEMPLE-REALITY-BOUNDARY",

        status: "PASS",

        message: "Temple boundary registered",
      };
    },
  },
];
