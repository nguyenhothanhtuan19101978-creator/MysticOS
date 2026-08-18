/**
 * MCK-EYE-INTELLIGENCE-002.2.9
 *
 * Runtime Behavior Risk & Complexity Classification
 * Test Matrix
 *
 * Purpose:
 * - Validate complexity classification.
 * - Validate runtime risk classification.
 * - Validate semantic dimensions.
 * - Validate behavioral indicators.
 * - Validate score calculation.
 * - Validate classifier service delegation.
 *
 * Safety:
 * - No AST parsing.
 * - No runtime execution.
 * - No application mutation.
 * - No Temple / Spatial / Reality coupling.
 */

import { describe, expect, it } from "vitest";

import {
  RuntimeBehaviorRiskClassifier,
  classifyRuntimeBehavior,
  type RuntimeBehaviorSemanticProfile,
} from "../index";

function createProfile(
  overrides: Partial<RuntimeBehaviorSemanticProfile> = {},
): RuntimeBehaviorSemanticProfile {
  return {
    schemaVersion: "1.0",

    componentName: "TestComponent",
    sourceFile: "TestComponent.tsx",

    interaction: {
      eventHandlers: [],
      count: 0,
    },

    state: {
      reads: [],
      writes: [],
      readCount: 0,
      writeCount: 0,
    },

    effects: {
      effects: [],
      count: 0,
      dependencies: [],
    },

    async: {
      operations: [],
      count: 0,
    },

    commands: {
      commands: [],
      count: 0,
    },

    navigation: {
      navigations: [],
      count: 0,
    },

    dependencies: {
      dependencies: [],
      count: 0,
      sources: [],
    },

    totals: {
      behaviors: 0,
      categories: 0,
    },

    ...overrides,
  };
}

function classify(
  overrides: Partial<RuntimeBehaviorSemanticProfile> = {},
) {
  return classifyRuntimeBehavior(
    createProfile(overrides),
  );
}

describe("MCK-EYE-INTELLIGENCE-002.2.9", () => {
  describe("RC-01 — Minimal Complexity", () => {
    it("classifies an empty behavior profile as MINIMAL", () => {
      const result = classify();

      expect(result.complexity).toBe("MINIMAL");
      expect(result.summary.complexityScore).toBe(0);
    });

    it("classifies a single interaction as LOW", () => {
      const result = classify({
        interaction: {
          eventHandlers: [],
          count: 1,
        },
      });

      expect(result.complexity).toBe("LOW");
      expect(result.summary.complexityScore).toBe(1);
    });
  });

  describe("RC-02 — Complexity Thresholds", () => {
    it("classifies score 3 as LOW", () => {
      const result = classify({
        interaction: {
          eventHandlers: [],
          count: 3,
        },
      });

      expect(result.summary.complexityScore).toBe(3);
      expect(result.complexity).toBe("LOW");
    });

    it("classifies score 4 as MODERATE", () => {
      const result = classify({
        interaction: {
          eventHandlers: [],
          count: 4,
        },
      });

      expect(result.summary.complexityScore).toBe(4);
      expect(result.complexity).toBe("MODERATE");
    });

    it("classifies score 8 as MODERATE", () => {
      const result = classify({
        interaction: {
          eventHandlers: [],
          count: 8,
        },
      });

      expect(result.summary.complexityScore).toBe(8);
      expect(result.complexity).toBe("MODERATE");
    });

    it("classifies score 9 as HIGH", () => {
      const result = classify({
        interaction: {
          eventHandlers: [],
          count: 9,
        },
      });

      expect(result.summary.complexityScore).toBe(9);
      expect(result.complexity).toBe("HIGH");
    });

    it("classifies score 15 as HIGH", () => {
      const result = classify({
        interaction: {
          eventHandlers: [],
          count: 15,
        },
      });

      expect(result.summary.complexityScore).toBe(15);
      expect(result.complexity).toBe("HIGH");
    });

    it("classifies score 16 as VERY_HIGH", () => {
      const result = classify({
        interaction: {
          eventHandlers: [],
          count: 16,
        },
      });

      expect(result.summary.complexityScore).toBe(16);
      expect(result.complexity).toBe("VERY_HIGH");
    });
  });

  describe("RC-03 — Risk Thresholds", () => {
    it("classifies score 0 as LOW", () => {
      const result = classify();

      expect(result.summary.riskScore).toBe(0);
      expect(result.risk).toBe("LOW");
    });

    it("classifies score 3 as GUARDED", () => {
      const result = classify({
        commands: {
          commands: [],
          count: 1,
        },
      });

      expect(result.summary.riskScore).toBe(3);
      expect(result.risk).toBe("GUARDED");
    });

    it("classifies score 4 as ELEVATED", () => {
      const result = classify({
        effects: {
          effects: [],
          count: 2,
          dependencies: [],
        },
      });

      expect(result.summary.riskScore).toBe(4);
      expect(result.risk).toBe("ELEVATED");
    });

    it("classifies score 8 as ELEVATED", () => {
      const result = classify({
        async: {
          operations: [],
          count: 2,
        },
        effects: {
          effects: [],
          count: 1,
          dependencies: [],
        },
      });

      expect(result.summary.riskScore).toBe(8);
      expect(result.risk).toBe("ELEVATED");
    });

    it("classifies score 9 as HIGH", () => {
      const result = classify({
        async: {
          operations: [],
          count: 3,
        },
      });

      expect(result.summary.riskScore).toBe(9);
      expect(result.risk).toBe("HIGH");
    });

    it("classifies score 15 as HIGH", () => {
      const result = classify({
        async: {
          operations: [],
          count: 5,
        },
      });

      expect(result.summary.riskScore).toBe(15);
      expect(result.risk).toBe("HIGH");
    });

    it("classifies score 16 as CRITICAL", () => {
      const result = classify({
        async: {
          operations: [],
          count: 6,
        },
      });

      expect(result.summary.riskScore).toBe(18);
      expect(result.risk).toBe("CRITICAL");
    });
  });

  describe("RC-04 — Dimension Extraction", () => {
    it("preserves all semantic dimensions", () => {
      const result = classify({
        interaction: {
          eventHandlers: [],
          count: 2,
        },

        state: {
          reads: [],
          writes: [],
          readCount: 3,
          writeCount: 2,
        },

        effects: {
          effects: [],
          count: 4,
          dependencies: ["open"],
        },

        async: {
          operations: [],
          count: 5,
        },

        commands: {
          commands: [],
          count: 2,
        },

        navigation: {
          navigations: [],
          count: 1,
        },

        dependencies: {
          dependencies: [],
          count: 7,
          sources: ["react"],
        },
      });

      expect(result.dimensions).toEqual({
        interaction: 2,
        state: 5,
        effects: 4,
        async: 5,
        commands: 2,
        navigation: 1,
        dependencies: 7,
      });
    });
  });

  describe("RC-05 — Complexity Score", () => {
    it("calculates weighted complexity correctly", () => {
      const result = classify({
        interaction: {
          eventHandlers: [],
          count: 2,
        },

        state: {
          reads: [],
          writes: [],
          readCount: 2,
          writeCount: 1,
        },

        effects: {
          effects: [],
          count: 2,
          dependencies: [],
        },

        async: {
          operations: [],
          count: 2,
        },

        commands: {
          commands: [],
          count: 1,
        },

        navigation: {
          navigations: [],
          count: 1,
        },

        dependencies: {
          dependencies: [],
          count: 3,
          sources: [],
        },
      });

      /*
       * interaction  = 2
       * state        = 3
       * effects      = 2 * 2 = 4
       * async        = 2 * 2 = 4
       * commands     = 1 * 2 = 2
       * navigation   = 1 * 2 = 2
       * dependencies = 3
       *
       * total = 20
       */

      expect(result.summary.complexityScore).toBe(20);
      expect(result.complexity).toBe("VERY_HIGH");
    });
  });

  describe("RC-06 — Risk Score", () => {
    it("calculates weighted risk correctly", () => {
      const result = classify({
        state: {
          reads: [],
          writes: [],
          readCount: 1,
          writeCount: 2,
        },

        effects: {
          effects: [],
          count: 2,
          dependencies: [],
        },

        async: {
          operations: [],
          count: 1,
        },

        commands: {
          commands: [],
          count: 1,
        },

        navigation: {
          navigations: [],
          count: 1,
        },
      });

      /*
       * effects       = 2 * 2 = 4
       * async         = 1 * 3 = 3
       * commands      = 1 * 3 = 3
       * navigation   = 1 * 3 = 3
       * state writes = 2 * 2 = 4
       *
       * total = 17
       */

      expect(result.summary.riskScore).toBe(17);
      expect(result.risk).toBe("CRITICAL");
    });
  });

  describe("RC-07 — Semantic Indicators", () => {
    it("detects INTERACTIVE", () => {
      const result = classify({
        interaction: {
          eventHandlers: [],
          count: 1,
        },
      });

      expect(result.indicators).toContain(
        "INTERACTIVE",
      );
    });

    it("detects STATEFUL", () => {
      const result = classify({
        state: {
          reads: [],
          writes: [],
          readCount: 1,
          writeCount: 0,
        },
      });

      expect(result.indicators).toContain(
        "STATEFUL",
      );
    });

    it("detects EFFECT_DRIVEN", () => {
      const result = classify({
        effects: {
          effects: [],
          count: 1,
          dependencies: [],
        },
      });

      expect(result.indicators).toContain(
        "EFFECT_DRIVEN",
      );
    });

    it("detects ASYNC_BEHAVIOR", () => {
      const result = classify({
        async: {
          operations: [],
          count: 1,
        },
      });

      expect(result.indicators).toContain(
        "ASYNC_BEHAVIOR",
      );
    });

    it("detects COMMAND_DRIVEN", () => {
      const result = classify({
        commands: {
          commands: [],
          count: 1,
        },
      });

      expect(result.indicators).toContain(
        "COMMAND_DRIVEN",
      );
    });

    it("detects NAVIGATION_DRIVEN", () => {
      const result = classify({
        navigation: {
          navigations: [],
          count: 1,
        },
      });

      expect(result.indicators).toContain(
        "NAVIGATION_DRIVEN",
      );
    });
  });

  describe("RC-08 — Heavy Behavior Indicators", () => {
    it("detects DEPENDENCY_HEAVY", () => {
      const result = classify({
        dependencies: {
          dependencies: [],
          count: 6,
          sources: [],
        },
      });

      expect(result.indicators).toContain(
        "DEPENDENCY_HEAVY",
      );
    });

    it("detects STATE_MUTATION_HEAVY", () => {
      const result = classify({
        state: {
          reads: [],
          writes: [],
          readCount: 1,
          writeCount: 4,
        },
      });

      expect(result.indicators).toContain(
        "STATE_MUTATION_HEAVY",
      );
    });

    it("detects ASYNC_HEAVY", () => {
      const result = classify({
        async: {
          operations: [],
          count: 4,
        },
      });

      expect(result.indicators).toContain(
        "ASYNC_HEAVY",
      );
    });

    it("detects COMMAND_HEAVY", () => {
      const result = classify({
        commands: {
          commands: [],
          count: 3,
        },
      });

      expect(result.indicators).toContain(
        "COMMAND_HEAVY",
      );
    });

    it("detects NAVIGATION_HEAVY", () => {
      const result = classify({
        navigation: {
          navigations: [],
          count: 3,
        },
      });

      expect(result.indicators).toContain(
        "NAVIGATION_HEAVY",
      );
    });
  });

  describe("RC-09 — Indicator Isolation", () => {
    it("does not emit unrelated indicators", () => {
      const result = classify({
        interaction: {
          eventHandlers: [],
          count: 1,
        },
      });

      expect(result.indicators).toEqual([
        "INTERACTIVE",
      ]);
    });

    it("does not mark zero dimensions as active", () => {
      const result = classify();

      expect(result.indicators).toEqual([]);
      expect(result.summary.indicatorCount).toBe(0);
    });
  });

  describe("RC-10 — Classifier Service", () => {
    it("delegates classification to the semantic classifier", () => {
      const profile = createProfile({
        interaction: {
          eventHandlers: [],
          count: 2,
        },
      });

      const classifier =
        new RuntimeBehaviorRiskClassifier();

      const result = classifier.classify(profile);

      expect(result.complexity).toBe("LOW");
      expect(result.risk).toBe("LOW");
      expect(result.dimensions.interaction).toBe(2);
    });
  });

  describe("RC-11 — Schema Integrity", () => {
    it("uses schema version 1.0", () => {
      const result = classify();

      expect(result.schemaVersion).toBe("1.0");
    });

    it("always exposes classification dimensions", () => {
      const result = classify();

      expect(result).toHaveProperty(
        "complexity",
      );

      expect(result).toHaveProperty("risk");

      expect(result).toHaveProperty(
        "dimensions",
      );

      expect(result).toHaveProperty(
        "indicators",
      );

      expect(result).toHaveProperty("summary");
    });

    it("reports indicator count consistently", () => {
      const result = classify({
        interaction: {
          eventHandlers: [],
          count: 1,
        },
        state: {
          reads: [],
          writes: [],
          readCount: 1,
          writeCount: 0,
        },
      });

      expect(result.summary.indicatorCount).toBe(
        result.indicators.length,
      );
    });
  });

  describe("RC-12 — Complete Classification", () => {
    it("classifies a complex operational component", () => {
      const result = classify({
        interaction: {
          eventHandlers: [],
          count: 4,
        },

        state: {
          reads: [],
          writes: [],
          readCount: 5,
          writeCount: 4,
        },

        effects: {
          effects: [],
          count: 3,
          dependencies: [
            "selectedRoute",
            "driver",
          ],
        },

        async: {
          operations: [],
          count: 4,
        },

        commands: {
          commands: [],
          count: 3,
        },

        navigation: {
          navigations: [],
          count: 3,
        },

        dependencies: {
          dependencies: [],
          count: 7,
          sources: [
            "react",
            "./RouteService",
          ],
        },
      });

      expect(result.complexity).toBe(
        "VERY_HIGH",
      );

      expect(result.risk).toBe("CRITICAL");

      expect(result.indicators).toEqual(
        expect.arrayContaining([
          "INTERACTIVE",
          "STATEFUL",
          "EFFECT_DRIVEN",
          "ASYNC_BEHAVIOR",
          "COMMAND_DRIVEN",
          "NAVIGATION_DRIVEN",
          "DEPENDENCY_HEAVY",
          "STATE_MUTATION_HEAVY",
          "ASYNC_HEAVY",
          "COMMAND_HEAVY",
          "NAVIGATION_HEAVY",
        ]),
      );

      expect(
        result.summary.complexityScore,
      ).toBeGreaterThan(15);

      expect(
        result.summary.riskScore,
      ).toBeGreaterThan(15);
    });
  });

  describe("RC-13 — Determinism", () => {
    it("produces identical classifications for identical profiles", () => {
      const profile = createProfile({
        interaction: {
          eventHandlers: [],
          count: 2,
        },
        state: {
          reads: [],
          writes: [],
          readCount: 2,
          writeCount: 1,
        },
        effects: {
          effects: [],
          count: 1,
          dependencies: ["open"],
        },
        async: {
          operations: [],
          count: 1,
        },
        commands: {
          commands: [],
          count: 1,
        },
        navigation: {
          navigations: [],
          count: 1,
        },
        dependencies: {
          dependencies: [],
          count: 2,
          sources: ["react"],
        },
      });

      const first =
        classifyRuntimeBehavior(profile);

      const second =
        classifyRuntimeBehavior(profile);

      expect(second).toEqual(first);
    });
  });
});