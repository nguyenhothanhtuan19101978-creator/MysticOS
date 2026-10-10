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
} from "@testing-library/react";

import {
  queryBus,
} from "../../../../communication";

import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

import type {
  CouncilBicanhRealityAssessmentResponse,
} from "../CouncilBicanhRealityAssessmentContract";

import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";

import {
  BrowserEvidenceRuntimeSource,
} from "../../../evidence/runtime/BrowserEvidenceRuntimeSource";

import type {
  CouncilBicanhRealityProofVerificationProvider,
} from "../../../evidence/verification/CouncilBicanhRealityProofVerificationProvider";

import type {
  DurableRealityProofVerification,
} from "../../../evidence/verification/DurableRealityProofVerificationContract";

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

const realityProofVerificationProvider:
  CouncilBicanhRealityProofVerificationProvider = {
    verify: async () => createVerifiedRealityProof(),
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

vi.mock(
  "../../../../../ui/mystic-space/render3d/components/MysticReality3DRenderer",
  () => ({
    MysticReality3DRenderer: ({
      children,
    }: {
      children: ReactNode;
    }) => (
      <div data-reality-3d-surface="true">
        {children}
      </div>
    ),
  }),
);

vi.mock(
  "../../../../../ui/mystic-space/render3d/scene/MysticLivingReality3DScene",
  () => ({
    MysticLivingReality3DScene: () => (
      <div data-mystic-reality-surface="true" />
    ),
  }),
);

import {
  MysticOSSpatialCompositionRoot,
} from "../../../../../ui/mystic-space/layout/MysticOSSpatialCompositionRoot";

describe(
  "MCK-BI-CANH-CONSULTATION-014.1 — Council Reality Assessment Gateway",
  () => {
    it(
      "Council receives filtered Reality Assessment from Bí Cảnh",
      async () => {
        render(
          <MysticOSSpatialCompositionRoot />,
        );

        expect(
          document.querySelector(
            "[data-reality-3d-surface]",
          ),
        ).not.toBeNull();

        const runtime =
          new BrowserEvidenceRuntimeSource().capture();

        expect(
          runtime.rendering.hasRenderableSurface,
        ).toBe(true);

        await bootCommunication(
          new NodeCouncilBicanhEvidenceFileProvider(),
          undefined,
          undefined,
          undefined,
          realityProofVerificationProvider,
        );

        const assessment =
          await queryBus.executeAsync<CouncilBicanhRealityAssessmentResponse>({
            name: "GET_BICANH_REALITY_ASSESSMENT",

            payload: {
              requester: "COUNCIL",
              checkpoint: "CURRENT",
              resource:
                "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

              realityInspection:
                createPassingRealityInspection(),

              securityContext: {
                ...createTestSecurityContext(),
                authorization: {
                  capabilities: ["EVIDENCE_READ"],
                },
              },
            },
          });

        expect(assessment).not.toBeNull();

        expect(assessment?.kind).toBe(
          "COUNCIL_BICANH_REALITY_ASSESSMENT",
        );

        expect(assessment?.evidence.content).toBe(true);
        expect(assessment?.evidence.runtime).toBe(true);
        expect(assessment?.evidence.manifest).toBe(true);
        expect(assessment?.evidence.file).toBe(true);

        expect(assessment?.assessment).toBe("OBSERVED");
        expect(assessment?.severity).toBe("INFO");

        expect(
          assessment?.diagnostics.runtimeRendering,
        ).toBe(true);

        expect(
          assessment?.diagnostics.runtimeOnline,
        ).toBe(true);

        expect(
          assessment?.diagnostics.runtimeHealthErrors,
        ).toEqual([]);

        expect(
          assessment?.diagnostics.runtimeHealthWarnings,
        ).toEqual([]);

        expect(assessment?.finding).toContain(
          "Reality evidence is complete",
        );

        expect(
          assessment?.recommendation,
        ).toBeTruthy();
      },
    );
    it("does not promote Reality Proof with an invalid target URL to OBSERVED", async () => {
  await bootCommunication(
    new NodeCouncilBicanhEvidenceFileProvider(),
    undefined,
    undefined,
    undefined,
    {
      verify: async () => ({
        ...createVerifiedRealityProof(),
        targetUrlValid: false,
        reasons: ["TARGET_URL_INVALID"],
      }),
    },
  );

  const assessment =
    await queryBus.executeAsync<CouncilBicanhRealityAssessmentResponse>({
      name: "GET_BICANH_REALITY_ASSESSMENT",
      payload: {
        requester: "COUNCIL",
        checkpoint: "REALITY-PROOF-INVALID-TARGET",
        resource:
          "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
        realityInspection: createPassingRealityInspection(),
        securityContext: {
          ...createTestSecurityContext(),
          authorization: {
            capabilities: ["EVIDENCE_READ"],
          },
        },
      },
    });

  expect(assessment?.assessment).toBe("PARTIAL");
  expect(assessment?.severity).toBe("WARNING");
});
  },
);
