import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";

import {
  describe,
  expect,
  it,
  vi,
} from "vitest";

import type {
  ReactNode,
} from "react";

import {
  render,
  waitFor,
} from "@testing-library/react";
import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";

import type {
  CouncilBicanhRealityProofVerificationProvider,
} from "../../../evidence/verification/CouncilBicanhRealityProofVerificationProvider";

import type {
  DurableRealityProofVerification,
} from "../../../evidence/verification/DurableRealityProofVerificationContract";

vi.mock(
  "../../../../../ui/mystic-space/render3d/components/MysticReality3DRenderer",
  () => ({
    MysticReality3DRenderer: ({
      children,
    }: {
      children: ReactNode;
    }) => (
      <div
        data-reality-3d-surface="true"
      >
        {children}
      </div>
    ),
  }),
);


vi.mock(
  "../../../../../ui/mystic-space/render3d/scene/MysticLivingReality3DScene",
  () => ({
    MysticLivingReality3DScene: () => (
      <div
        data-mystic-reality-surface="true"
      />
    ),
  }),
);


/*
 * ============================================================
 * SPATIAL TEMPLE SHELL
 *
 * MCK-BI-CANH-CONSULTATION-014.3
 *
 * The production SpatialTempleShellSurface is lazy-loaded
 * by MysticOSSpatialCompositionRoot.
 *
 * This test is validating:
 *
 *   Spatial Root
 *       +
 *   live Decision Context
 *
 * It is NOT testing React.lazy / Suspense itself.
 *
 * Therefore the lazy boundary is mocked while preserving
 * the production DOM contract required by this test:
 *
 *   data-spatial-surface="command"
 *   data-command-surface="true"
 * ============================================================
 */

vi.mock(
  "../../../../../ui/mystic-space/layout/SpatialTempleShellSurface",
  () => ({
    SpatialTempleShellSurface: () => (
      <div
        data-spatial-surface="command"
      >
        <section
          data-command-surface="true"
        />
      </div>
    ),
  }),
);


import {
  queryBus,
} from "../../../../communication";


import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";


import {
  MysticOSSpatialCompositionRoot,
} from "../../../../../ui/mystic-space/layout/MysticOSSpatialCompositionRoot";


import type {
  CouncilBicanhEvidenceDecisionContext,
} from "../CouncilBicanhEvidenceDecisionContextContract";

const createVerifiedRealityProof =
  (): DurableRealityProofVerification => ({
    kind: "DURABLE_REALITY_PROOF_VERIFICATION",
    verified: true,
    integrityValid: true,
    proofValid: true,
    targetUrlValid: true,
    fingerprint: "test-reality-proof-fingerprint",
    expectedFingerprint: "test-reality-proof-fingerprint",
    verifiedAt: "2026-10-08T00:00:00.000Z",
    reasons: ["TEST_REALITY_PROOF_VERIFIED"],
  });

const createRejectedRealityProof =
  (): DurableRealityProofVerification => ({
    kind: "DURABLE_REALITY_PROOF_VERIFICATION",
    verified: false,
    integrityValid: false,
    proofValid: true,
    targetUrlValid: true,
    fingerprint: "test-actual-reality-proof",
    expectedFingerprint: "test-expected-reality-proof",
    verifiedAt: "2026-10-08T00:00:00.000Z",
    reasons: ["TEST_REALITY_PROOF_REJECTED"],
  });

let rejectRealityProof = false;

const realityProofVerificationProvider:
  CouncilBicanhRealityProofVerificationProvider = {
    verify: async () =>
      rejectRealityProof
        ? createRejectedRealityProof()
        : createVerifiedRealityProof(),
  };

const createPassingRealityInspection = () => ({
  screen: "MysticOS Reality Assessment test surface",
  status: "PASS" as const,
  observations: [
    {
      visible: true,
      mounted: true,
      responsive: true,
      issues: [],
    },
  ],
});


describe(
  "MCK-BI-CANH-CONSULTATION-014.3 — Council Evidence Decision Context",
  () => {

    it(
      "creates decision context from live Bí Cảnh Evidence",
      async () => {

        render(
          <MysticOSSpatialCompositionRoot />,
        );


        /*
         * ======================================================
         * SPATIAL COMMAND SURFACE
         * ======================================================
         */

        await waitFor(() => {

          expect(
            document.querySelector(
              "[data-command-surface]",
            ),
          )
            .not
            .toBeNull();

        });


        /*
         * ======================================================
         * REALITY 3D SURFACE
         * ======================================================
         */

        const realitySurface =
          document.querySelector(
            "[data-reality-3d-surface]",
          );


        expect(
          realitySurface,
        )
          .not
          .toBeNull();


        /*
         * ======================================================
         * MYSTIC REALITY SURFACE
         * ======================================================
         */

        const mysticRealitySurface =
          document.querySelector(
            "[data-mystic-reality-surface]",
          );


        expect(
          mysticRealitySurface,
        )
          .not
          .toBeNull();


        /*
         * ======================================================
         * BOOT COMMUNICATION
         * ======================================================
         */

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
  undefined,
  undefined,
  undefined,
  realityProofVerificationProvider,
);


        /*
         * ======================================================
         * LIVE COUNCIL → BÍ CẢNH DECISION CONTEXT
         * ======================================================
         */

        const context =
          await queryBus.executeAsync<
            CouncilBicanhEvidenceDecisionContext
          >({

            name:
              "GET_BICANH_EVIDENCE_DECISION_CONTEXT",

            payload: {

              requester:
                "COUNCIL",
              realityInspection: createPassingRealityInspection(),
              checkpoint:
                "MCK-BI-CANH-CONSULTATION-014.3",

              question:
                "Dashboard hiện tại có trạng thái gì?",

              resource:
                "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
                securityContext: {
  ...createTestSecurityContext(),
  authorization: {
    capabilities: [
      "EVIDENCE_READ",
    ],
  },
},
  
            },

          });


        /*
         * ======================================================
         * DECISION CONTEXT EXISTENCE
         * ======================================================
         */

        expect(
          context,
        )
          .not
          .toBeNull();


        /*
         * ======================================================
         * DECISION CONTEXT IDENTITY
         * ======================================================
         */

        expect(
          context?.kind,
        )
          .toBe(
            "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",
          );


        expect(
          context?.checkpoint,
        )
          .toBe(
            "MCK-BI-CANH-CONSULTATION-014.3",
          );


        /*
         * ======================================================
         * REALITY ASSESSMENT
         * ======================================================
         */

        expect(
          context?.assessment,
        )
          .toBe(
            "OBSERVED",
          );


        expect(
          context?.severity,
        )
          .toBe(
            "INFO",
          );
          expect(context?.realityDiagnostics.runtimeRendering)
  .toBe(true);

expect(context?.realityDiagnostics.runtimeOnline)
  .toBe(true);

expect(context?.realityDiagnostics.runtimeHealthErrors)
  .toEqual([]);

expect(context?.realityDiagnostics.runtimeHealthWarnings)
  .toEqual([]);

        /*
         * ======================================================
         * DECISION READINESS
         * ======================================================
         */

        expect(
          context?.decisionReady,
        )
          .toBe(
            true,
          );


        /*
         * ======================================================
         * DASHBOARD SNAPSHOT
         * ======================================================
         */

        expect(
          context?.dashboardSnapshot,
        )
          .not
          .toBeNull();


        expect(
          context?.dashboardSnapshot?.source,
        )
          .toBeDefined();


        expect(
          context?.dashboardSnapshot?.source.url,
        )
          .toBe(
            window.location.href,
          );


        /*
         * ======================================================
         * LIVE FILE EVIDENCE
         * ======================================================
         */

        expect(
          context?.fileEvidenceContent,
        )
          .toContain(
            "COUNCIL_EVIDENCE_SENTINEL_001",
          );


        /*
         * ======================================================
         * TEMPORAL IDENTITY
         * ======================================================
         */

        expect(
          context?.createdAt,
        )
          .toBeTruthy();

        // Switch the provider only between complete query runs.
        rejectRealityProof = true;

        const rejectedContext =
          await queryBus.executeAsync<
            CouncilBicanhEvidenceDecisionContext
          >({
            name: "GET_BICANH_EVIDENCE_DECISION_CONTEXT",
            payload: {
              requester: "COUNCIL",
              checkpoint: "MCK-BI-CANH-CONSULTATION-014.3-NEGATIVE",
              question: "Dashboard hiện tại có trạng thái gì?",
              resource:
                "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
              securityContext: {
                ...createTestSecurityContext(),
                authorization: {
                  capabilities: ["EVIDENCE_READ"],
                },
              },
            },
          });

        expect(rejectedContext).not.toBeNull();
        expect(rejectedContext?.assessment).toBe("PARTIAL");
        expect(rejectedContext?.severity).toBe("WARNING");
        expect(rejectedContext?.decisionReady).toBe(false);
      },
    );

  },
);



