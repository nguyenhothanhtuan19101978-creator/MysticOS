import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";
import {
  describe,
  expect,
  it,
} from "vitest";


import {
  queryBus,
} from "../../../../communication";


import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";


import {
  DefaultCouncilBicanhEvidenceFindingConsumer,
} from "../CouncilBicanhEvidenceFindingConsumer";
import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";

import type {
  CouncilBicanhEvidenceBundle,
} from "../../../evidence/bundle/CouncilBicanhEvidenceBundleContract";


describe(
  "MCK-BI-CANH-CONSULTATION-014.1 â€” Council Reality Finding",
  () => {

    it(
      "Council derives a Reality Finding from live Evidence Bundle",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);


        const bundle =
          await queryBus.executeAsync<CouncilBicanhEvidenceBundle>({
            name:
              "GET_EVIDENCE_BUNDLE",

            payload: {

              requester:
                "COUNCIL",

              checkpoint:
                "MCK-BI-CANH-CONSULTATION-014",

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


        expect(
          bundle,
        )
          .toBeDefined();


        expect(
          bundle,
        )
          .not
          .toBeNull();


        if (!bundle) {

          throw new Error(
            "Council did not receive live Evidence Bundle",
          );

        }


        expect(
          bundle.content,
        )
          .toBeDefined();


        expect(
          bundle.runtime,
        )
          .toBeDefined();


        expect(
          bundle.fileEvidence,
        )
          .toBeDefined();


        expect(
          bundle.manifest,
        )
          .toBeDefined();


        const consumer =
          new DefaultCouncilBicanhEvidenceFindingConsumer();


        const finding =
          consumer.assess(
            bundle,
          );


        expect(
          finding.kind,
        )
          .toBe(
            "COUNCIL_BICANH_EVIDENCE_FINDING",
          );


        expect(
          finding.checkpoint,
        )
          .toBe(
            "MCK-BI-CANH-CONSULTATION-014",
          );


        expect(
          finding.assessment,
        )
          .toBeDefined();


        expect(
          [
            "OBSERVED",
            "PARTIAL",
            "UNAVAILABLE",
          ],
        )
          .toContain(
            finding.assessment,
          );


        expect(
          [
            "INFO",
            "WARNING",
            "CRITICAL",
          ],
        )
          .toContain(
            finding.severity,
          );


        expect(
          finding.evidenceAvailable,
        )
          .toBeDefined();


        expect(
          finding.contentAvailable,
        )
          .toBeDefined();


        expect(
          finding.runtimeAvailable,
        )
          .toBeDefined();


        expect(
          finding.manifestComplete,
        )
          .toBeDefined();


        expect(
          finding.runtimeSource,
        )
          .toBeTruthy();


        expect(
          typeof finding.runtimeRendering,
        )
          .toBe(
            "boolean",
          );


        expect(
          typeof finding.runtimeOnline,
        )
          .toBe(
            "boolean",
          );


        expect(
          Array.isArray(
            finding.runtimeHealthErrors,
          ),
        )
          .toBe(
            true,
          );


        expect(
          Array.isArray(
            finding.runtimeHealthWarnings,
          ),
        )
          .toBe(
            true,
          );


        expect(
          finding.fileEvidenceContent,
        )
          .toContain(
            "COUNCIL_EVIDENCE_SENTINEL_001",
          );


        expect(
          finding.capturedAt,
        )
          .toBeTruthy();


        expect(
          finding.finding,
        )
          .toBeTruthy();


        expect(
          finding.recommendation,
        )
          .toBeTruthy();

      },
    );

  },
);


