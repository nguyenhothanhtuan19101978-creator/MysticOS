/**
 * MCK-EYE-INTELLIGENCE-002.2.7
 *
 * Runtime Behavior Semantic Aggregation Test Matrix
 *
 * Purpose:
 * - Validate RuntimeBehaviorSemanticAggregator.
 * - Validate component-level behavior profiles.
 * - Verify category aggregation.
 * - Verify effect dependency aggregation.
 * - Verify dependency source normalization.
 * - Verify totals and category counts.
 *
 * Safety:
 * - No AST parsing.
 * - No runtime execution.
 * - No application mutation.
 * - No dependency on Temple / Spatial / Reality layers.
 */

import { describe, expect, it } from "vitest";

import {
  RuntimeBehaviorSemanticAggregator,
  createRuntimeBehaviorSemanticModel,
  type RuntimeBehavior,
} from "../index";

function createModel(
  behaviors: RuntimeBehavior[],
  componentName = "TestComponent",
  sourceFile = "TestComponent.tsx",
) {
  return createRuntimeBehaviorSemanticModel(
    componentName,
    sourceFile,
    behaviors,
  );
}

function aggregate(
  behaviors: RuntimeBehavior[],
  componentName = "TestComponent",
  sourceFile = "TestComponent.tsx",
) {
  const aggregator =
    new RuntimeBehaviorSemanticAggregator();

  return aggregator.aggregate(
    createModel(
      behaviors,
      componentName,
      sourceFile,
    ),
  );
}

describe("MCK-EYE-INTELLIGENCE-002.2.7", () => {
  describe("RA-01 — Interaction Profile", () => {
    it("aggregates event handlers", () => {
      const profile = aggregate([
        {
          kind: "EVENT_HANDLER",
          name: "onClick",
          handler: "() => executeAction()",
        },
        {
          kind: "EVENT_HANDLER",
          name: "onMouseEnter",
          handler: "() => focus()",
        },
      ]);

      expect(profile.interaction.count).toBe(2);

      expect(profile.interaction.eventHandlers).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: "EVENT_HANDLER",
            name: "onClick",
          }),
          expect.objectContaining({
            kind: "EVENT_HANDLER",
            name: "onMouseEnter",
          }),
        ]),
      );
    });

    it("returns an empty interaction profile when no events exist", () => {
      const profile = aggregate([]);

      expect(profile.interaction.count).toBe(0);
      expect(profile.interaction.eventHandlers).toHaveLength(0);
    });
  });

  describe("RA-02 — State Profile", () => {
    it("separates state reads and writes", () => {
      const profile = aggregate([
        {
          kind: "STATE_READ",
          name: "open",
          operation: "READ",
        },
        {
          kind: "STATE_READ",
          name: "selectedRoute",
          operation: "READ",
        },
        {
          kind: "STATE_WRITE",
          name: "setOpen",
          operation: "WRITE",
        },
      ]);

      expect(profile.state.readCount).toBe(2);
      expect(profile.state.writeCount).toBe(1);

      expect(profile.state.reads).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            name: "open",
          }),
          expect.objectContaining({
            name: "selectedRoute",
          }),
        ]),
      );

      expect(profile.state.writes).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            name: "setOpen",
          }),
        ]),
      );
    });

    it("does not mix reads and writes", () => {
      const profile = aggregate([
        {
          kind: "STATE_READ",
          name: "open",
          operation: "READ",
        },
        {
          kind: "STATE_WRITE",
          name: "setOpen",
          operation: "WRITE",
        },
      ]);

      expect(
        profile.state.reads.every(
          (behavior) =>
            behavior.kind === "STATE_READ",
        ),
      ).toBe(true);

      expect(
        profile.state.writes.every(
          (behavior) =>
            behavior.kind === "STATE_WRITE",
        ),
      ).toBe(true);
    });
  });

  describe("RA-03 — Effect Profile", () => {
    it("aggregates effects", () => {
      const profile = aggregate([
        {
          kind: "EFFECT",
          dependencies: ["open"],
        },
        {
          kind: "EFFECT",
          dependencies: ["selectedRoute"],
        },
      ]);

      expect(profile.effects.count).toBe(2);

      expect(profile.effects.effects).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: "EFFECT",
            dependencies: ["open"],
          }),
          expect.objectContaining({
            kind: "EFFECT",
            dependencies: ["selectedRoute"],
          }),
        ]),
      );
    });

    it("deduplicates effect dependencies", () => {
      const profile = aggregate([
        {
          kind: "EFFECT",
          dependencies: ["open", "selectedRoute"],
        },
        {
          kind: "EFFECT",
          dependencies: ["open", "driver"],
        },
      ]);

      expect(profile.effects.dependencies).toEqual([
        "open",
        "selectedRoute",
        "driver",
      ]);
    });

    it("handles effects without dependencies", () => {
      const profile = aggregate([
        {
          kind: "EFFECT",
          dependencies: [],
        },
      ]);

      expect(profile.effects.count).toBe(1);
      expect(profile.effects.dependencies).toEqual([]);
    });
  });

  describe("RA-04 — Async Profile", () => {
    it("aggregates async operations", () => {
      const profile = aggregate([
        {
          kind: "ASYNC_OPERATION",
          name: "loadData",
          operation: "ASYNC_FUNCTION",
        },
        {
          kind: "ASYNC_OPERATION",
          name: "await",
          operation: "AWAIT",
        },
        {
          kind: "ASYNC_OPERATION",
          name: "Promise",
          operation: "PROMISE",
        },
      ]);

      expect(profile.async.count).toBe(3);

      expect(profile.async.operations).toHaveLength(3);
    });
  });

  describe("RA-05 — Command Profile", () => {
    it("aggregates command behavior", () => {
      const profile = aggregate([
        {
          kind: "COMMAND",
          name: "dispatch",
          expression:
            'dispatch({ type: "OPEN_PANEL" })',
        },
        {
          kind: "COMMAND",
          name: "executeAction",
          expression:
            'executeAction("REFRESH")',
        },
      ]);

      expect(profile.commands.count).toBe(2);

      expect(profile.commands.commands).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            name: "dispatch",
          }),
          expect.objectContaining({
            name: "executeAction",
          }),
        ]),
      );
    });
  });

  describe("RA-06 — Navigation Profile", () => {
    it("aggregates navigation behavior", () => {
      const profile = aggregate([
        {
          kind: "NAVIGATION",
          target: '"/command-center"',
          expression:
            'navigate("/command-center")',
        },
        {
          kind: "NAVIGATION",
          target: '"/reality"',
          expression:
            'navigateTo("/reality")',
        },
      ]);

      expect(profile.navigation.count).toBe(2);

      expect(profile.navigation.navigations).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            target: '"/command-center"',
          }),
          expect.objectContaining({
            target: '"/reality"',
          }),
        ]),
      );
    });
  });

  describe("RA-07 — Dependency Profile", () => {
    it("aggregates dependencies", () => {
      const profile = aggregate([
        {
          kind: "DEPENDENCY",
          name: "react",
          source:
            'import React from "react";',
        },
        {
          kind: "DEPENDENCY",
          name: "./TempleShell",
          source:
            'import { TempleShell } from "./TempleShell";',
        },
      ]);

      expect(profile.dependencies.count).toBe(2);

      expect(profile.dependencies.sources).toEqual([
        "react",
        "./TempleShell",
      ]);
    });

    it("deduplicates dependency source names", () => {
      const profile = aggregate([
        {
          kind: "DEPENDENCY",
          name: "react",
          source:
            'import React from "react";',
        },
        {
          kind: "DEPENDENCY",
          name: "react",
          source:
            'import { useState } from "react";',
        },
      ]);

      expect(profile.dependencies.count).toBe(2);

      expect(profile.dependencies.sources).toEqual([
        "react",
      ]);
    });
  });

  describe("RA-08 — Component Identity", () => {
    it("preserves component identity", () => {
      const profile = aggregate(
        [],
        "MysticCommandCenter",
        "src/ui/MysticCommandCenter.tsx",
      );

      expect(profile.componentName).toBe(
        "MysticCommandCenter",
      );

      expect(profile.sourceFile).toBe(
        "src/ui/MysticCommandCenter.tsx",
      );
    });
  });

  describe("RA-09 — Totals", () => {
    it("counts all behavior observations", () => {
      const profile = aggregate([
        {
          kind: "EVENT_HANDLER",
          name: "onClick",
          handler: "() => {}",
        },
        {
          kind: "STATE_READ",
          name: "open",
          operation: "READ",
        },
        {
          kind: "STATE_WRITE",
          name: "setOpen",
          operation: "WRITE",
        },
        {
          kind: "EFFECT",
          dependencies: ["open"],
        },
        {
          kind: "ASYNC_OPERATION",
          name: "loadData",
          operation: "ASYNC_FUNCTION",
        },
        {
          kind: "COMMAND",
          name: "dispatch",
          expression: "dispatch(action)",
        },
        {
          kind: "NAVIGATION",
          target: '"/home"',
          expression: 'navigate("/home")',
        },
        {
          kind: "DEPENDENCY",
          name: "react",
          source:
            'import React from "react";',
        },
      ]);

      expect(profile.totals.behaviors).toBe(8);
    });

    it("counts populated semantic categories", () => {
      const profile = aggregate([
        {
          kind: "EVENT_HANDLER",
          name: "onClick",
          handler: "() => {}",
        },
        {
          kind: "STATE_READ",
          name: "open",
          operation: "READ",
        },
        {
          kind: "STATE_WRITE",
          name: "setOpen",
          operation: "WRITE",
        },
        {
          kind: "EFFECT",
          dependencies: ["open"],
        },
        {
          kind: "ASYNC_OPERATION",
          name: "loadData",
          operation: "ASYNC_FUNCTION",
        },
        {
          kind: "COMMAND",
          name: "dispatch",
          expression: "dispatch(action)",
        },
        {
          kind: "NAVIGATION",
          target: '"/home"',
          expression: 'navigate("/home")',
        },
        {
          kind: "DEPENDENCY",
          name: "react",
          source:
            'import React from "react";',
        },
      ]);

      expect(profile.totals.categories).toBe(8);
    });

    it("returns zero totals for an empty model", () => {
      const profile = aggregate([]);

      expect(profile.totals.behaviors).toBe(0);
      expect(profile.totals.categories).toBe(0);
    });
  });

  describe("RA-10 — Profile Isolation", () => {
    it("does not mutate the source semantic model", () => {
      const behaviors: RuntimeBehavior[] = [
        {
          kind: "EVENT_HANDLER",
          name: "onClick",
          handler: "() => {}",
        },
        {
          kind: "EFFECT",
          dependencies: ["open"],
        },
      ];

      const model = createModel(behaviors);

      const originalBehaviors = [...model.behaviors];

      const aggregator =
        new RuntimeBehaviorSemanticAggregator();

      aggregator.aggregate(model);

      expect(model.behaviors).toEqual(
        originalBehaviors,
      );
    });
  });

  describe("RA-11 — Complete Profile", () => {
    it("builds a complete component behavior profile", () => {
      const profile = aggregate(
        [
          {
            kind: "EVENT_HANDLER",
            name: "onClick",
            handler: "() => setOpen(true)",
          },
          {
            kind: "STATE_READ",
            name: "open",
            operation: "READ",
          },
          {
            kind: "STATE_WRITE",
            name: "setOpen",
            operation: "WRITE",
          },
          {
            kind: "EFFECT",
            dependencies: ["open", "selectedRoute"],
          },
          {
            kind: "ASYNC_OPERATION",
            name: "loadRoute",
            operation: "ASYNC_FUNCTION",
          },
          {
            kind: "ASYNC_OPERATION",
            name: "await",
            operation: "AWAIT",
          },
          {
            kind: "COMMAND",
            name: "dispatch",
            expression:
              'dispatch({ type: "OPEN_ROUTE" })',
          },
          {
            kind: "NAVIGATION",
            target: '"/routes"',
            expression:
              'navigate("/routes")',
          },
          {
            kind: "DEPENDENCY",
            name: "react",
            source:
              'import React from "react";',
          },
          {
            kind: "DEPENDENCY",
            name: "./RouteService",
            source:
              'import { RouteService } from "./RouteService";',
          },
        ],
        "MysticCommandCenter",
        "src/ui/MysticCommandCenter.tsx",
      );

      expect(profile).toMatchObject({
        schemaVersion: "1.0",
        componentName: "MysticCommandCenter",
        sourceFile:
          "src/ui/MysticCommandCenter.tsx",

        interaction: {
          count: 1,
        },

        state: {
          readCount: 1,
          writeCount: 1,
        },

        effects: {
          count: 1,
          dependencies: [
            "open",
            "selectedRoute",
          ],
        },

        async: {
          count: 2,
        },

        commands: {
          count: 1,
        },

        navigation: {
          count: 1,
        },

        dependencies: {
          count: 2,
          sources: [
            "react",
            "./RouteService",
          ],
        },

        totals: {
          behaviors: 10,
          categories: 8,
        },
      });
    });
  });

  describe("RA-12 — Schema Integrity", () => {
    it("uses the expected profile schema version", () => {
      const profile = aggregate([]);

      expect(profile.schemaVersion).toBe("1.0");
    });

    it("always exposes all semantic profile categories", () => {
      const profile = aggregate([]);

      expect(profile).toHaveProperty(
        "interaction",
      );

      expect(profile).toHaveProperty("state");

      expect(profile).toHaveProperty("effects");

      expect(profile).toHaveProperty("async");

      expect(profile).toHaveProperty("commands");

      expect(profile).toHaveProperty("navigation");

      expect(profile).toHaveProperty(
        "dependencies",
      );

      expect(profile).toHaveProperty("totals");
    });
  });
});