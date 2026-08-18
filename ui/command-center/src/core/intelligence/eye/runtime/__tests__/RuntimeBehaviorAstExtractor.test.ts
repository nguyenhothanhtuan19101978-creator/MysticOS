/**
 * MCK-EYE-INTELLIGENCE-002.2.5
 *
 * Runtime Behavior Extraction Test Matrix
 *
 * Purpose:
 * - Validate RuntimeBehaviorAstExtractor.
 * - Verify observable runtime behavior extraction from TS/TSX AST.
 * - Keep extraction tests independent from application runtime.
 *
 * Safety:
 * - No runtime execution.
 * - No mutation of MysticOS runtime.
 * - No dependency on Temple / Spatial / Reality layers.
 */

import { describe, expect, it } from "vitest";
import ts from "typescript";

import { RuntimeBehaviorAstExtractor } from "../RuntimeBehaviorAstExtractor";

function createSourceFile(source: string): ts.SourceFile {
  return ts.createSourceFile(
    "RuntimeBehaviorFixture.tsx",
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
}

function extract(source: string) {
  const extractor = new RuntimeBehaviorAstExtractor();

  return extractor.extract({
    sourceFile: createSourceFile(source),
  });
}

function kinds(source: string): string[] {
  return extract(source).behaviors.map(
    (behavior) => behavior.kind,
  );
}

describe("MCK-EYE-INTELLIGENCE-002.2.5", () => {
  describe("RB-01 — Event Handler", () => {
    it("detects JSX event handlers", () => {
      const result = extract(`
        function TestComponent() {
          return <button onClick={() => executeAction()} />;
        }
      `);

      expect(result.behaviors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: "EVENT_HANDLER",
            name: "onClick",
          }),
        ]),
      );
    });
  });

  describe("RB-02 / RB-03 — State", () => {
    it("detects state read and write semantics", () => {
      const result = extract(`
        function TestComponent() {
          const [open, setOpen] = useState(false);

          return (
            <button onClick={() => setOpen(true)}>
              {open ? "Open" : "Closed"}
            </button>
          );
        }
      `);

      expect(result.behaviors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: "STATE_READ",
            name: "open",
            operation: "READ",
          }),
          expect.objectContaining({
            kind: "STATE_WRITE",
            name: "setOpen",
            operation: "WRITE",
          }),
        ]),
      );
    });
  });

  describe("RB-04 — Effect", () => {
    it("detects useEffect and dependency array", () => {
      const result = extract(`
        function TestComponent() {
          const [open] = useState(false);

          useEffect(() => {
            console.log(open);
          }, [open]);

          return null;
        }
      `);

      expect(result.behaviors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: "EFFECT",
            dependencies: ["open"],
          }),
        ]),
      );
    });

    it("detects useLayoutEffect", () => {
      const result = extract(`
        function TestComponent() {
          useLayoutEffect(() => {
            console.log("layout");
          }, []);

          return null;
        }
      `);

      expect(result.behaviors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: "EFFECT",
            dependencies: [],
          }),
        ]),
      );
    });
  });

  describe("RB-05 — Async Function", () => {
    it("detects async functions", () => {
      const result = extract(`
        async function loadData() {
          return fetch("/api/data");
        }
      `);

      expect(result.behaviors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: "ASYNC_OPERATION",
            name: "loadData",
            operation: "ASYNC_FUNCTION",
          }),
        ]),
      );
    });

    it("detects async arrow functions", () => {
      const result = extract(`
        const loadData = async () => {
          return fetch("/api/data");
        };
      `);

      expect(result.behaviors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: "ASYNC_OPERATION",
            name: "loadData",
            operation: "ASYNC_FUNCTION",
          }),
        ]),
      );
    });
  });

  describe("RB-06 — Await", () => {
    it("detects await expressions", () => {
      const result = extract(`
        async function loadData() {
          const response = await fetch("/api/data");
          return response;
        }
      `);

      expect(result.behaviors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: "ASYNC_OPERATION",
            name: "await",
            operation: "AWAIT",
          }),
        ]),
      );
    });

    it("detects multiple await expressions", () => {
      const result = extract(`
        async function loadData() {
          const first = await fetch("/api/first");
          const second = await fetch("/api/second");

          return {
            first,
            second,
          };
        }
      `);

      const awaitOperations = result.behaviors.filter(
        (behavior) =>
          behavior.kind === "ASYNC_OPERATION" &&
          behavior.operation === "AWAIT",
      );

      expect(awaitOperations).toHaveLength(2);
    });
  });

  describe("RB-07 — Promise", () => {
    it("detects Promise construction", () => {
      const result = extract(`
        function loadData() {
          return new Promise((resolve) => {
            resolve(true);
          });
        }
      `);

      expect(result.behaviors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: "ASYNC_OPERATION",
            name: "Promise",
            operation: "PROMISE",
          }),
        ]),
      );
    });
  });

  describe("RB-08 — Command", () => {
    it("detects dispatch command calls", () => {
      const result = extract(`
        function TestComponent() {
          dispatch({
            type: "OPEN_PANEL",
          });

          return null;
        }
      `);

      expect(result.behaviors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: "COMMAND",
            name: "dispatch",
          }),
        ]),
      );
    });

    it("detects execute-style commands", () => {
      const result = extract(`
        function TestComponent() {
          executeAction("OPEN_PANEL");
          return null;
        }
      `);

      expect(result.behaviors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: "COMMAND",
            name: "executeAction",
          }),
        ]),
      );
    });

    it("detects invoke-style commands", () => {
      const result = extract(`
        function TestComponent() {
          invokeCommand("OPEN_PANEL");
          return null;
        }
      `);

      expect(result.behaviors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: "COMMAND",
            name: "invokeCommand",
          }),
        ]),
      );
    });
  });

  describe("RB-09 — Navigation", () => {
    it("detects navigation calls", () => {
      const result = extract(`
        function TestComponent() {
          navigate("/command-center");
          return null;
        }
      `);

      expect(result.behaviors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: "NAVIGATION",
            target: '"/command-center"',
          }),
        ]),
      );
    });

    it("detects navigateTo calls", () => {
      const result = extract(`
        function TestComponent() {
          navigateTo("/reality");
          return null;
        }
      `);

      expect(result.behaviors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: "NAVIGATION",
            target: '"/reality"',
          }),
        ]),
      );
    });

    it("detects router navigation", () => {
      const result = extract(`
        function TestComponent() {
          router.push("/command-center");
          return null;
        }
      `);

      expect(result.behaviors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: "NAVIGATION",
          }),
        ]),
      );
    });
  });

  describe("RB-10 — Dependency", () => {
    it("detects imports", () => {
      const result = extract(`
        import React from "react";
        import { useState } from "react";
        import { TempleShell } from "./TempleShell";

        function TestComponent() {
          return null;
        }
      `);

      const dependencies = result.behaviors.filter(
        (behavior) => behavior.kind === "DEPENDENCY",
      );

      expect(dependencies).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: "DEPENDENCY",
            name: "react",
          }),
          expect.objectContaining({
            kind: "DEPENDENCY",
            name: "./TempleShell",
          }),
        ]),
      );
    });

    it("preserves separate dependency declarations", () => {
      const result = extract(`
        import React from "react";
        import { useState } from "react";

        function TestComponent() {
          return null;
        }
      `);

      const dependencies = result.behaviors.filter(
        (behavior) => behavior.kind === "DEPENDENCY",
      );

      expect(dependencies).toHaveLength(2);
      expect(
        dependencies.every(
          (behavior) => behavior.kind === "DEPENDENCY",
        ),
      ).toBe(true);
    });
  });

  describe("RB-11 — Component Detection", () => {
    it("detects named React-style components", () => {
      const result = extract(`
        function MysticCommandCenter() {
          return <main />;
        }
      `);

      expect(result.componentName).toBe(
        "MysticCommandCenter",
      );
    });

    it("detects arrow-function components", () => {
      const result = extract(`
        const MysticCommandSpace = () => {
          return <main />;
        };
      `);

      expect(result.componentName).toBe(
        "MysticCommandSpace",
      );
    });

    it("falls back to UnknownComponent", () => {
      const result = extract(`
        const value = 42;
      `);

      expect(result.componentName).toBe(
        "UnknownComponent",
      );
    });
  });

  describe("RB-12 — Deduplication", () => {
    it("does not duplicate a single AST behavior observation", () => {
      const result = extract(`
        function TestComponent() {
          return (
            <button onClick={() => dispatch({ type: "OPEN" })}>
              Open
            </button>
          );
        }
      `);

      const eventHandlers = result.behaviors.filter(
        (behavior) => behavior.kind === "EVENT_HANDLER",
      );

      expect(eventHandlers).toHaveLength(1);

      expect(eventHandlers[0]).toEqual(
        expect.objectContaining({
          kind: "EVENT_HANDLER",
          name: "onClick",
        }),
      );
    });

    it("preserves distinct dependency declarations", () => {
      const result = extract(`
        import React from "react";
        import { useState } from "react";

        function TestComponent() {
          return null;
        }
      `);

      const dependencies = result.behaviors.filter(
        (behavior) => behavior.kind === "DEPENDENCY",
      );

      expect(dependencies).toHaveLength(2);

      expect(
        dependencies.every(
          (behavior) => behavior.kind === "DEPENDENCY",
        ),
      ).toBe(true);
    });
  });

  describe("Location Metadata", () => {
    it("attaches source location metadata", () => {
      const result = extract(`
        function TestComponent() {
          return <button onClick={() => executeAction()} />;
        }
      `);

      const eventHandler = result.behaviors.find(
        (behavior) =>
          behavior.kind === "EVENT_HANDLER",
      );

      expect(eventHandler?.location).toEqual(
        expect.objectContaining({
          filePath: "RuntimeBehaviorFixture.tsx",
        }),
      );

      expect(eventHandler?.location?.line).toBeGreaterThan(0);
      expect(eventHandler?.location?.column).toBeGreaterThan(0);
    });
  });

  describe("Matrix Integrity", () => {
    it("covers the complete behavior family", () => {
      const detectedKinds = kinds(`
        import React from "react";

        function TestComponent() {
          const [open, setOpen] = useState(false);

          useEffect(() => {
            console.log(open);
          }, [open]);

          async function loadData() {
            const response = await fetch("/api");
            return response;
          }

          dispatch({ type: "OPEN" });
          navigate("/home");

          return (
            <button onClick={() => setOpen(true)}>
              {open ? "Open" : "Closed"}
            </button>
          );
        }
      `);

      expect(detectedKinds).toEqual(
        expect.arrayContaining([
          "DEPENDENCY",
          "STATE_READ",
          "STATE_WRITE",
          "EFFECT",
          "ASYNC_OPERATION",
          "COMMAND",
          "NAVIGATION",
          "EVENT_HANDLER",
        ]),
      );
    });
  });
});