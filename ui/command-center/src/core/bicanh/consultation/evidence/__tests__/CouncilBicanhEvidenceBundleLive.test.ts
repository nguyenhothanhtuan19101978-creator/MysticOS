import { describe, expect, it } from "vitest";

import { queryBus } from "../../../../communication";

import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

import type {
  CouncilBicanhEvidenceBundle,
} from "../../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

describe(
  "MCK-BI-CANH-CONSULTATION-013.3 — Council Live Evidence Bundle",
  () => {
    it(
      "Council requests live evidence bundle through Bí Cảnh communication",
      async () => {
        await bootCommunication();

        const bundle =
          queryBus.execute<CouncilBicanhEvidenceBundle>({
            name: "GET_EVIDENCE_BUNDLE",
          });

        expect(bundle).toBeDefined();
        expect(bundle).not.toBeNull();

        expect(bundle?.kind).toBe(
          "COUNCIL_BICANH_EVIDENCE_BUNDLE",
        );

        expect(bundle?.checkpoint).toBeDefined();

        expect(bundle?.content).toBeDefined();

        expect(bundle?.runtime).toBeDefined();

        expect(bundle?.manifest).toBeDefined();

        expect(bundle?.manifest.kind).toBe(
          "COUNCIL_BICANH_EVIDENCE_MANIFEST",
        );

        expect(bundle?.manifest.sources).toEqual([
          "BICANH_CONTENT",
          "BICANH_RUNTIME",
        ]);

        expect(bundle?.manifest.capabilities).toEqual([
          "GET_CONTENT",
          "GET_RUNTIME",
        ]);

        expect(bundle?.capturedAt).toBeTruthy();

        expect(bundle?.manifest.capturedAt).toBeTruthy();

        expect(bundle?.available).toBe(
          bundle?.manifest.complete,
        );
      },
    );
  },
);