import { describe, expect, it } from "vitest";

import { queryBus } from "../../../../communication";

import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";

import type {
  EvidenceRuntimeSnapshot,
} from "../../../evidence/runtime/EvidenceRuntimeContract";

describe(
  "MCK-BI-CANH-CONSULTATION-013.2 — Council Live GET_RUNTIME",
  () => {
    it(
      "Council requests live runtime evidence through Bí Cảnh communication",
      async () => {
        await bootCommunication();

        const securityContext =
          createTestSecurityContext();

        const runtime =
           await queryBus.executeAsync<EvidenceRuntimeSnapshot>({
            name: "GET_RUNTIME",
            payload: {
              requester: "COUNCIL",
              securityContext,
            },
          });

        expect(runtime).toBeDefined();
        expect(runtime).not.toBeNull();

        expect(
          runtime?.source,
        ).toBeDefined();

        expect(
          runtime?.rendering,
        ).toBeDefined();

        expect(
          runtime?.health,
        ).toBeDefined();

        expect(
          runtime?.capturedAt,
        ).toBeTruthy();
      },
    );
  },
);