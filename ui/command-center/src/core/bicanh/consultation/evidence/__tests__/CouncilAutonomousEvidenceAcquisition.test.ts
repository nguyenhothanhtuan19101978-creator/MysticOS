import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";

import {
  describe,
  expect,
  it,
  beforeEach,
} from "vitest";

import {
  councilAutonomousEvidenceAcquisition,
} from "../CouncilAutonomousEvidenceAcquisition";

import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";

describe(
  "MCK-BI-CANH-CONSULTATION-016 — Council Autonomous Evidence Acquisition",
  () => {
    beforeEach(async () => {
      document.body.innerHTML = `
        <main>
          <h1>MysticOS</h1>
          <p>Council Autonomous Evidence Acquisition</p>
          <button type="button">
            Consultation
          </button>
        </main>
      `;

      await bootCommunication(
        new NodeCouncilBicanhEvidenceFileProvider(),
      );
    });

    /*
     * Shared Council Work / Objective decision context.
     *
     * This must live at describe scope so every test can reuse
     * the same Council context.
     */
    const baseInput = {
      requester:
        "COUNCIL",

      workId:
        "WORK-016",

      objective:
        "Validate autonomous evidence acquisition readiness.",

      question:
        "Which renderer implementation should Council inspect?",

      checkpoint:
        "MCK-BI-CANH-CONSULTATION-016",

      resource:
        "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
    };

    it(
      "Council detects missing evidence, plans a request, requests Bí Cảnh evidence, and receives a real bundle",
      async () => {
        const result =
          await councilAutonomousEvidenceAcquisition.acquire({
            securityContext:
              createTestSecurityContext(),

            ...baseInput,
          });

        expect(
          result,
        )
          .toBeDefined();

        expect(
          result.need.needed,
        )
          .toBe(
            true,
          );

        expect(
          result.request,
        )
          .not
          .toBeNull();

        expect(
          result.request?.kind,
        )
          .toBe(
            "COUNCIL_EVIDENCE_REQUEST",
          );

        expect(
          result.response,
        )
          .not
          .toBeNull();

        expect(
          result.response?.kind,
        )
          .toBe(
            "COUNCIL_EVIDENCE_RESPONSE",
          );

        expect(
          result.response?.accepted,
        )
          .toBe(
            true,
          );

        expect(
          result.available,
        )
          .toBe(
            true,
          );

        expect(
          result.acquired,
        )
          .toBe(
            true,
          );

        expect(
          result.bundle,
        )
          .not
          .toBeNull();

        expect(
          result.bundle?.kind,
        )
          .toBe(
            "COUNCIL_BICANH_EVIDENCE_BUNDLE",
          );
      },
    );

    it(
      "discovers the canonical Bí Cảnh evidence resource when resource is not supplied",
      async () => {
        const result =
          await councilAutonomousEvidenceAcquisition.acquire({
            securityContext:
              createTestSecurityContext(),

            ...baseInput,

            resource:
              undefined,

            question:
              "Which authoritative Council consultation evidence resource should Council inspect?",
          });

        expect(
          result.request,
        )
          .not
          .toBeNull();

        expect(
          result.request?.resource,
        )
          .toBe(
            "evidence/MCK-BI-CANH-CONSULTATION-RESOURCE-001.txt",
          );

        expect(
          result.response,
        )
          .not
          .toBeNull();

        expect(
          result.available,
        )
          .toBe(
            true,
          );

        expect(
          result.acquired,
        )
          .toBe(
            true,
          );

        expect(
          result.bundle,
        )
          .not
          .toBeNull();
      },
    );

    it(
      "does not request evidence again when current evidence is available and complete",
      async () => {
        const result =
          await councilAutonomousEvidenceAcquisition.acquire({
            securityContext:
              createTestSecurityContext(),

            ...baseInput,

            evidenceAvailable:
              true,

            evidenceComplete:
              true,
          });

        expect(
          result.need.needed,
        )
          .toBe(
            false,
          );

        expect(
          result.need.reason,
        )
          .toBe(
            "Evidence is available and complete.",
          );

        expect(
          result.request,
        )
          .toBe(
            null,
          );

        expect(
          result.response,
        )
          .toBe(
            null,
          );

        expect(
          result.acquired,
        )
          .toBe(
            false,
          );

        expect(
          result.available,
        )
          .toBe(
            true,
          );

        expect(
          result.bundle,
        )
          .toBe(
            null,
          );
      },
    );

    it(
      "requests evidence when current evidence is available but incomplete",
      async () => {
        const result =
          await councilAutonomousEvidenceAcquisition.acquire({
            securityContext:
              createTestSecurityContext(),

            ...baseInput,

            evidenceAvailable:
              true,

            evidenceComplete:
              false,
          });

        expect(
          result.need.needed,
        )
          .toBe(
            true,
          );

        expect(
          result.need.reason,
        )
          .toBe(
            "Evidence is available but incomplete.",
          );

        expect(
          result.request,
        )
          .not
          .toBeNull();

        expect(
          result.response,
        )
          .not
          .toBeNull();

        expect(
          result.response?.accepted,
        )
          .toBe(
            true,
          );

        expect(
          result.available,
        )
          .toBe(
            true,
          );

        expect(
          result.acquired,
        )
          .toBe(
            true,
          );

        expect(
          result.bundle,
        )
          .not
          .toBe(
            null,
          );
      },
    );

    it(
      "requests evidence when no authoritative evidence state is supplied",
      async () => {
        const result =
          await councilAutonomousEvidenceAcquisition.acquire({
            securityContext:
              createTestSecurityContext(),

            ...baseInput,
          });

        expect(
          result.need.needed,
        )
          .toBe(
            true,
          );

        expect(
          result.need.reason,
        )
          .toBe(
            "Evidence is unavailable.",
          );

        expect(
          result.request,
        )
          .not
          .toBeNull();

        expect(
          result.response,
        )
          .not
          .toBeNull();

        expect(
          result.response?.accepted,
        )
          .toBe(
            true,
          );

        expect(
          result.available,
        )
          .toBe(
            true,
          );

        expect(
          result.acquired,
        )
          .toBe(
            true,
          );

        expect(
          result.bundle,
        )
          .not
          .toBe(
            null,
          );
      },
    );
  },
);
