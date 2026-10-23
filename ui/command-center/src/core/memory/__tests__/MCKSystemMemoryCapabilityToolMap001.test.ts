import {
  describe,
  expect,
  it,
} from "vitest";


import {
  mysticMemoryCapabilityService,
} from "../MysticMemoryCapabilityService";


import {
  mysticSystemMemoryService,
} from "../MysticSystemMemoryService";


import {
  MysticMemoryToolRegistry,
} from "../MysticMemoryToolRegistry.generated";


describe(
  "MCK-SYSTEM-MEMORY-CAPABILITY-TOOL-MAP-001 — Extensible System Capability & Tool Discovery",
  () => {

    it(
      "exposes the existing capability map",
      () => {

        const capabilities =
          mysticMemoryCapabilityService
            .getCapabilities();


        expect(
          capabilities.length,
        ).toBeGreaterThan(0);


        expect(
          capabilities.some(
            capability =>
              capability.id ===
              "system-memory",
          ),
        ).toBe(true);


        expect(
          capabilities.some(
            capability =>
              capability.id ===
              "bicanh-dashboard-snapshot",
          ),
        ).toBe(true);


        expect(
          capabilities.some(
            capability =>
              capability.id ===
              "bicanh-reality-assessment",
          ),
        ).toBe(true);

      },
    );


    it(
      "discovers real tools from tools/dev",
      () => {

        expect(
          MysticMemoryToolRegistry.length,
        ).toBeGreaterThan(0);


        const tools =
          mysticSystemMemoryService
            .getTools();


        expect(
          tools.length,
        ).toBeGreaterThan(0);


        expect(
          tools.every(
            tool =>
              tool.type ===
              "TOOL",
          ),
        ).toBe(true);


        expect(
          tools.some(
            tool =>
              tool.name ===
              "mck-dashboard",
          ),
        ).toBe(true);


        expect(
          tools.some(
            tool =>
              tool.name ===
              "mck-memory",
          ),
        ).toBe(true);


        expect(
          tools.some(
            tool =>
              tool.name ===
              "mck-pipeline",
          ),
        ).toBe(true);

      },
    );


    it(
      "supports system-wide capability and tool search",
      () => {

        const dashboardResults =
          mysticSystemMemoryService
            .search(
              "mck-dashboard",
            );


        expect(
          dashboardResults.length,
        ).toBeGreaterThan(0);


        expect(
          dashboardResults.some(
            entry =>
              entry.name ===
              "mck-dashboard",
          ),
        ).toBe(true);


        const realityResults =
          mysticSystemMemoryService
            .search(
              "GET_DASHBOARD_SNAPSHOT",
            );


        expect(
          realityResults.length,
        ).toBeGreaterThan(0);


        expect(
          realityResults.some(
            entry =>
              entry.id ===
              "bicanh-dashboard-snapshot",
          ),
        ).toBe(true);

      },
    );


    it(
      "exposes the unified System Memory map",
      () => {

        const map =
          mysticSystemMemoryService
            .getMap();


        expect(
          map.capabilities.length,
        ).toBeGreaterThan(0);


        expect(
          map.tools.length,
        ).toBeGreaterThan(0);


        expect(
          Array.isArray(
            map.functions,
          ),
        ).toBe(true);


        expect(
          map.tools.every(
            tool =>
              tool.type ===
              "TOOL",
          ),
        ).toBe(true);

      },
    );


    it(
      "keeps tool discovery extensible",
      () => {

        const entries =
          mysticSystemMemoryService
            .getAllEntries();


        expect(
          entries.length,
        ).toBeGreaterThan(
          mysticMemoryCapabilityService
            .getCapabilities()
            .length,
        );


        const generatedToolIds =
          MysticMemoryToolRegistry.map(
            tool =>
              tool.id,
          );


        expect(
          new Set(
            generatedToolIds,
          ).size,
        ).toBe(
          generatedToolIds.length,
        );

      },
    );

  },
);