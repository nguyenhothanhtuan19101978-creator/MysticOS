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


describe(
  "MCK-SYSTEM-MEMORY-CAPABILITY-TOOL-MAP-001 — Extensible System Capability & Tool Discovery",
  () => {


    it(
      "exposes existing MysticOS capabilities through System Memory",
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

      },
    );


    it(
      "discovers real tools from the generated tools/dev registry",
      () => {

        const tools =
          mysticSystemMemoryService
            .getTools();


        expect(
          tools.length,
        ).toBeGreaterThan(0);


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
              "mck-pipeline",
          ),
        ).toBe(true);


        expect(
          tools.every(
            tool =>
              tool.type ===
              "TOOL",
          ),
        ).toBe(true);

      },
    );


    it(
      "supports cross-capability and tool search",
      () => {

        const result =
          mysticSystemMemoryService
            .search(
              "mck-dashboard",
            );


        expect(
          result.length,
        ).toBeGreaterThan(0);


        expect(
          result.some(
            entry =>
              entry.name ===
              "mck-dashboard",
          ),
        ).toBe(true);

      },
    );


    it(
      "returns a unified system memory map",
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

      },
    );

  },
);