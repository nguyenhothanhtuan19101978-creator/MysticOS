import { describe, expect, it } from "vitest";

import { queryBus } from "../../../../communication";

import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

import type {
  CouncilBicanhEvidenceManifestResponse,
} from "../CouncilBicanhEvidenceManifestContract";

describe(
  "MCK-BI-CANH-CONSULTATION-013.4 — Council Live Evidence Manifest",
  () => {
    it(
      "Council requests live evidence manifest through Bí Cảnh communication",
      async () => {
        await bootCommunication();

        const response =
  queryBus.execute<CouncilBicanhEvidenceManifestResponse>({
    name: "GET_EVIDENCE_MANIFEST",
  });

        expect(response).toBeDefined();
        expect(response).not.toBeNull();

        expect(
          response?.source,
        ).toBe("BICANH");

        expect(
          response?.capability,
        ).toBe(
          "GET_EVIDENCE_MANIFEST",
        );

        expect(
          response?.available,
        ).toBeDefined();

        expect(
          response?.manifest,
        ).toBeDefined();

        expect(
          response?.manifest.kind,
        ).toBe(
          "COUNCIL_BICANH_EVIDENCE_MANIFEST",
        );

        expect(
          response?.manifest.checkpoint,
        ).toBe("LIVE");

        expect(
          response?.manifest.sources,
        ).toEqual([
          "BICANH_CONTENT",
          "BICANH_RUNTIME",
        ]);

        expect(
          response?.manifest.capabilities,
        ).toEqual([
          "GET_CONTENT",
          "GET_RUNTIME",
        ]);

        expect(
          response?.manifest.complete,
        ).toBe(response?.available);

        expect(
          response?.manifest.capturedAt,
        ).toBeTruthy();

        expect(
          response?.retrievedAt,
        ).toBeTruthy();
      },
    );
  },
);