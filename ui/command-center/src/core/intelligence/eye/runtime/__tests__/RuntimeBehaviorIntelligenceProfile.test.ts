/**
 * MCK-EYE-INTELLIGENCE-002.2.11
 *
 * Runtime Behavior Intelligence Profile Test Matrix
 *
 * Purpose:
 * - Validate RuntimeBehaviorIntelligenceProfile.
 * - Validate profile composition.
 * - Validate intelligence signals.
 * - Validate behavior density.
 * - Validate dominant dimensions.
 * - Validate builder integration.
 *
 * Safety:
 * - No AST parsing.
 * - No runtime execution.
 * - No application mutation.
 * - No Temple / Spatial / Reality coupling.
 */

import { describe, expect, it } from "vitest";

import {
  RuntimeBehaviorIntelligenceProfileBuilder,
  createRuntimeBehaviorIntelligenceProfile,
  type RuntimeBehaviorClassification,
  type RuntimeBehaviorSemanticProfile,
} from "../index";

function createSemantics(
  overrides: Partial<RuntimeBehaviorSemanticProfile> = {},
): RuntimeBehaviorSemanticProfile {
  return {
    schemaVersion: "1.0" as const,

    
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

function createClassification(
  overrides: Partial<RuntimeBehaviorClassification> = {},
): RuntimeBehaviorClassification {
  return {
    schemaVersion: "1.0" as const,

    complexity: "MINIMAL",
    risk: "LOW",

    dimensions: {
      interaction: 0,
      state: 0,
      effects: 0,
      async: 0,
      commands: 0,
      navigation: 0,
      dependencies: 0,
    },

    indicators: [],

    summary: {
      complexityScore: 0,
      riskScore: 0,
      indicatorCount: 0,
    },

    ...overrides,
  };
}

function createProfile(
  semantics: RuntimeBehaviorSemanticProfile,
  classification: RuntimeBehaviorClassification,
) {
  return createRuntimeBehaviorIntelligenceProfile(
    semantics,
    classification,
  );
}

describe("MCK-EYE-INTELLIGENCE-002.2.11", () => {
  describe("IP-01 â€” Schema Integrity", () => {
    it("uses schema version 1.0", () => {
      const profile = createProfile(
        createSemantics(),
        createClassification(),
      );

      expect(profile.schemaVersion).toBe("1.0");
    });

    it("exposes semantic and classification layers", () => {
      const profile = createProfile(
        createSemantics(),
        createClassification(),
      );

      expect(profile).toHaveProperty(
        "semantics",
      );

      expect(profile).toHaveProperty(
        "classification",
      );

      expect(profile).toHaveProperty(
        "intelligence",
      );
    });
  });

  describe("IP-02 â€” Component Identity", () => {
    it("preserves component identity", () => {
      const semantics = createSemantics({
        schemaVersion: "1.0" as const,
      componentName: "MysticCommandCenter",
        sourceFile:
          "src/ui/MysticCommandCenter.tsx",
      });

      const profile = createProfile(
        semantics,
        createClassification(),
      );

      expect(profile.componentName).toBe(
        "MysticCommandCenter",
      );

      expect(profile.sourceFile).toBe(
        "src/ui/MysticCommandCenter.tsx",
      );
    });
  });

  describe("IP-03 â€” Semantic Composition", () => {
    it("preserves the complete semantic profile", () => {
      const semantics = createSemantics({
        interaction: {
          eventHandlers: [],
          count: 2,
        },

        state: {
          reads: [],
          writes: [],
          readCount: 3,
          writeCount: 1,
        },

        effects: {
          effects: [],
          count: 2,
          dependencies: ["open"],
        },

        totals: {
          behaviors: 8,
          categories: 3,
        },
      });

      const classification =
        createClassification();

      const profile = createProfile(
        semantics,
        classification,
      );

      expect(profile.semantics).toBe(
        semantics,
      );

      expect(profile.semantics.interaction.count)
        .toBe(2);

      expect(profile.semantics.state.readCount)
        .toBe(3);

      expect(profile.semantics.state.writeCount)
        .toBe(1);

      expect(profile.semantics.effects.count)
        .toBe(2);
    });
  });

  describe("IP-04 â€” Classification Composition", () => {
    it("preserves the complete classification", () => {
      const classification =
        createClassification({
          complexity: "HIGH",
          risk: "ELEVATED",

          dimensions: {
            interaction: 2,
            state: 3,
            effects: 1,
            async: 2,
            commands: 1,
            navigation: 0,
            dependencies: 4,
          },

          indicators: [
            "INTERACTIVE",
            "STATEFUL",
            "ASYNC_BEHAVIOR",
          ],

          summary: {
            complexityScore: 17,
            riskScore: 10,
            indicatorCount: 3,
          },
        });

      const profile = createProfile(
        createSemantics(),
        classification,
      );

      expect(
        profile.classification,
      ).toBe(classification);

      expect(
        profile.classification.complexity,
      ).toBe("HIGH");

      expect(
        profile.classification.risk,
      ).toBe("ELEVATED");

      expect(
        profile.classification.summary
          .complexityScore,
      ).toBe(17);

      expect(
        profile.classification.summary.riskScore,
      ).toBe(10);
    });
  });

  describe("IP-05 â€” Interaction Signal", () => {
    it("detects interaction", () => {
      const classification =
        createClassification({
          dimensions: {
            interaction: 1,
            state: 0,
            effects: 0,
            async: 0,
            commands: 0,
            navigation: 0,
            dependencies: 0,
          },
        });

      const profile = createProfile(
        createSemantics(),
        classification,
      );

      expect(
        profile.intelligence.hasInteraction,
      ).toBe(true);
    });

    it("does not detect interaction when dimension is zero", () => {
      const profile = createProfile(
        createSemantics(),
        createClassification(),
      );

      expect(
        profile.intelligence.hasInteraction,
      ).toBe(false);
    });
  });

  describe("IP-06 â€” State Signal", () => {
    it("detects state behavior", () => {
      const classification =
        createClassification({
          dimensions: {
            interaction: 0,
            state: 4,
            effects: 0,
            async: 0,
            commands: 0,
            navigation: 0,
            dependencies: 0,
          },
        });

      const profile = createProfile(
        createSemantics(),
        classification,
      );

      expect(
        profile.intelligence.hasState,
      ).toBe(true);
    });
  });

  describe("IP-07 â€” Effects Signal", () => {
    it("detects effect behavior", () => {
      const classification =
        createClassification({
          dimensions: {
            interaction: 0,
            state: 0,
            effects: 2,
            async: 0,
            commands: 0,
            navigation: 0,
            dependencies: 0,
          },
        });

      const profile = createProfile(
        createSemantics(),
        classification,
      );

      expect(
        profile.intelligence.hasEffects,
      ).toBe(true);
    });
  });

  describe("IP-08 â€” Async Signal", () => {
    it("detects async behavior", () => {
      const classification =
        createClassification({
          dimensions: {
            interaction: 0,
            state: 0,
            effects: 0,
            async: 3,
            commands: 0,
            navigation: 0,
            dependencies: 0,
          },
        });

      const profile = createProfile(
        createSemantics(),
        classification,
      );

      expect(
        profile.intelligence.hasAsync,
      ).toBe(true);
    });
  });

  describe("IP-09 â€” Command Signal", () => {
    it("detects command behavior", () => {
      const classification =
        createClassification({
          dimensions: {
            interaction: 0,
            state: 0,
            effects: 0,
            async: 0,
            commands: 2,
            navigation: 0,
            dependencies: 0,
          },
        });

      const profile = createProfile(
        createSemantics(),
        classification,
      );

      expect(
        profile.intelligence.hasCommands,
      ).toBe(true);
    });
  });

  describe("IP-10 â€” Navigation Signal", () => {
    it("detects navigation behavior", () => {
      const classification =
        createClassification({
          dimensions: {
            interaction: 0,
            state: 0,
            effects: 0,
            async: 0,
            commands: 0,
            navigation: 2,
            dependencies: 0,
          },
        });

      const profile = createProfile(
        createSemantics(),
        classification,
      );

      expect(
        profile.intelligence.hasNavigation,
      ).toBe(true);
    });
  });

  describe("IP-11 â€” Dependency Signal", () => {
    it("detects dependencies", () => {
      const classification =
        createClassification({
          dimensions: {
            interaction: 0,
            state: 0,
            effects: 0,
            async: 0,
            commands: 0,
            navigation: 0,
            dependencies: 4,
          },
        });

      const profile = createProfile(
        createSemantics(),
        classification,
      );

      expect(
        profile.intelligence.hasDependencies,
      ).toBe(true);
    });
  });

  describe("IP-12 â€” Behavior Density", () => {
    it("calculates behavior density", () => {
      const semantics = createSemantics({
        totals: {
          behaviors: 10,
          categories: 5,
        },
      });

      const profile = createProfile(
        semantics,
        createClassification(),
      );

      expect(
        profile.intelligence.behaviorDensity,
      ).toBe(2);
    });

    it("returns zero density for an empty profile", () => {
      const profile = createProfile(
        createSemantics({
          totals: {
            behaviors: 0,
            categories: 0,
          },
        }),
        createClassification(),
      );

      expect(
        profile.intelligence.behaviorDensity,
      ).toBe(0);
    });

    it("uses active category count as the denominator", () => {
      const semantics = createSemantics({
        totals: {
          behaviors: 12,
          categories: 3,
        },
      });

      const profile = createProfile(
        semantics,
        createClassification(),
      );

      expect(
        profile.intelligence.behaviorDensity,
      ).toBe(4);
    });
  });

  describe("IP-13 â€” Dominant Dimensions", () => {
    it("identifies the strongest dimension", () => {
      const classification =
        createClassification({
          dimensions: {
            interaction: 2,
            state: 8,
            effects: 3,
            async: 4,
            commands: 1,
            navigation: 0,
            dependencies: 2,
          },
        });

      const profile = createProfile(
        createSemantics(),
        classification,
      );

      expect(
        profile.intelligence.dominantDimensions,
      ).toEqual(["state"]);
    });

    it("supports multiple equally dominant dimensions", () => {
      const classification =
        createClassification({
          dimensions: {
            interaction: 5,
            state: 2,
            effects: 5,
            async: 1,
            commands: 0,
            navigation: 0,
            dependencies: 3,
          },
        });

      const profile = createProfile(
        createSemantics(),
        classification,
      );

      expect(
        profile.intelligence.dominantDimensions,
      ).toEqual([
        "interaction",
        "effects",
      ]);
    });

    it("returns no dominant dimension for an empty profile", () => {
      const profile = createProfile(
        createSemantics(),
        createClassification(),
      );

      expect(
        profile.intelligence.dominantDimensions,
      ).toEqual([]);
    });
  });

  describe("IP-14 â€” Builder Integration", () => {
    it("builds an intelligence profile from a semantic model", () => {
      const model = {
        schemaVersion: "1.0" as const,
      componentName: "MysticCommandCenter",
        sourceFile:
          "src/ui/MysticCommandCenter.tsx",

        behaviors: [
          {
            kind: "EVENT_HANDLER" as const,
            name: "onClick",
            handler: "() => setOpen(true)",
          },
          {
            kind: "STATE_READ" as const,
            name: "open",
            operation: "READ" as const,
          },
          {
            kind: "STATE_WRITE" as const,
            name: "setOpen",
            operation: "WRITE" as const,
          },
          {
            kind: "COMMAND" as const,
            name: "dispatch",
            expression:
              'dispatch({ type: "OPEN" })',
          },
        ],
      };

      const builder =
        new RuntimeBehaviorIntelligenceProfileBuilder();

      const profile = builder.build(model);

      expect(profile.componentName).toBe(
        "MysticCommandCenter",
      );

      expect(profile.sourceFile).toBe(
        "src/ui/MysticCommandCenter.tsx",
      );

      expect(
        profile.semantics.interaction.count,
      ).toBe(1);

      expect(
        profile.semantics.state.readCount,
      ).toBe(1);

      expect(
        profile.semantics.state.writeCount,
      ).toBe(1);

      expect(
        profile.semantics.commands.count,
      ).toBe(1);

      expect(
        profile.classification.dimensions
          .interaction,
      ).toBe(1);

      expect(
        profile.classification.dimensions.state,
      ).toBe(2);

      expect(
        profile.classification.dimensions.commands,
      ).toBe(1);

      expect(
        profile.intelligence.hasInteraction,
      ).toBe(true);

      expect(
        profile.intelligence.hasState,
      ).toBe(true);

      expect(
        profile.intelligence.hasCommands,
      ).toBe(true);
    });
  });

  describe("IP-15 â€” Full Operational Profile", () => {
    it("builds a complete intelligence representation", () => {
      const semantics = createSemantics({
        schemaVersion: "1.0" as const,
      componentName: "MysticOperationalCommandCenter",

        interaction: {
          eventHandlers: [],
          count: 3,
        },

        state: {
          reads: [],
          writes: [],
          readCount: 5,
          writeCount: 2,
        },

        effects: {
          effects: [],
          count: 2,
          dependencies: [
            "selectedRoute",
            "driver",
          ],
        },

        async: {
          operations: [],
          count: 3,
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
          count: 4,
          sources: [
            "react",
            "./RouteService",
          ],
        },

        totals: {
          behaviors: 20,
          categories: 7,
        },
      });

      const classification =
        createClassification({
          complexity: "VERY_HIGH",
          risk: "HIGH",

          dimensions: {
            interaction: 3,
            state: 7,
            effects: 2,
            async: 3,
            commands: 2,
            navigation: 1,
            dependencies: 4,
          },

          indicators: [
            "INTERACTIVE",
            "STATEFUL",
            "EFFECT_DRIVEN",
            "ASYNC_BEHAVIOR",
            "COMMAND_DRIVEN",
            "NAVIGATION_DRIVEN",
          ],

          summary: {
            complexityScore: 31,
            riskScore: 27,
            indicatorCount: 6,
          },
        });

      const profile = createProfile(
        semantics,
        classification,
      );

      expect(profile.schemaVersion).toBe(
        "1.0",
      );

      expect(profile.componentName).toBe(
        "MysticOperationalCommandCenter",
      );

      expect(
        profile.intelligence.behaviorDensity,
      ).toBeCloseTo(20 / 7);

      expect(
        profile.intelligence.hasInteraction,
      ).toBe(true);

      expect(
        profile.intelligence.hasState,
      ).toBe(true);

      expect(
        profile.intelligence.hasEffects,
      ).toBe(true);

      expect(
        profile.intelligence.hasAsync,
      ).toBe(true);

      expect(
        profile.intelligence.hasCommands,
      ).toBe(true);

      expect(
        profile.intelligence.hasNavigation,
      ).toBe(true);

      expect(
        profile.intelligence.hasDependencies,
      ).toBe(true);

      expect(
        profile.intelligence.dominantDimensions,
      ).toEqual(["state"]);

      expect(
        profile.classification.complexity,
      ).toBe("VERY_HIGH");

      expect(
        profile.classification.risk,
      ).toBe("HIGH");
    });
  });

  describe("IP-16 â€” Determinism", () => {
    it("produces identical profiles for identical inputs", () => {
      const semantics = createSemantics({
        totals: {
          behaviors: 8,
          categories: 4,
        },
      });

      const classification =
        createClassification({
          complexity: "MODERATE",
          risk: "ELEVATED",

          dimensions: {
            interaction: 2,
            state: 4,
            effects: 1,
            async: 0,
            commands: 1,
            navigation: 0,
            dependencies: 0,
          },
        });

      const first = createProfile(
        semantics,
        classification,
      );

      const second = createProfile(
        semantics,
        classification,
      );

      expect(second).toEqual(first);
    });
  });

  describe("IP-17 â€” Source Isolation", () => {
    it("does not mutate semantic input", () => {
      const semantics = createSemantics({
        totals: {
          behaviors: 5,
          categories: 2,
        },
      });

      const classification =
        createClassification({
          dimensions: {
            interaction: 2,
            state: 3,
            effects: 0,
            async: 0,
            commands: 0,
            navigation: 0,
            dependencies: 0,
          },
        });

      const originalSemantics =
        structuredClone(semantics);

      const originalClassification =
        structuredClone(classification);

      createProfile(
        semantics,
        classification,
      );

      expect(semantics).toEqual(
        originalSemantics,
      );

      expect(classification).toEqual(
        originalClassification,
      );
    });
  });
});



