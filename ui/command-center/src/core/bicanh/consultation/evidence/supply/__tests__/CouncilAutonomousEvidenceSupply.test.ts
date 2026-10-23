import {
  describe,
  expect,
  it,
} from "vitest";
import {
  createTestSecurityContext,
} from "../../../../../security/context/__tests__/createTestSecurityContext";

import {
  bootCommunication,
} from "../../../../../kernel/boot/bootCommunication";


import {
  CouncilAutonomousEvidenceSupply,
} from "../CouncilAutonomousEvidenceSupply";

import type {
  CouncilBicanhEvidenceBundle,
} from "../../../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

import { 
  NodeCouncilBicanhEvidenceFileProvider 

} from "../../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";

describe(
  "Council Autonomous Evidence Supply",
  () => {

    it(
      "supplies live evidence through the existing bundle pipeline",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);


        const supply =
          new CouncilAutonomousEvidenceSupply();


        const result =
          await supply.supply({

            requester:
              "COUNCIL",

            checkpoint:
              "MCK-BI-CANH-CONSULTATION-015",

            
              workId: "MCK-BI-CANH-CONSULTATION-SUPPLY-WORK",

            question:
              "What evidence is currently available?",

            resource:
              "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
            securityContext:
  createTestSecurityContext(),
          });


        expect(
          result.accepted,
        ).toBe(
          true,
        );


        expect(
          result.availability,
        ).toBe(
          "AVAILABLE",
        );


        expect(
          result.grounding,
        ).toBe(
          "GROUNDED",
        );


        expect(
          result.evidence,
        ).not.toBeNull();


        const evidence =
  result.evidence as CouncilBicanhEvidenceBundle;


expect(
  evidence.manifest.complete,
).toBe(
  true,
);


        expect(
          result.references.map(
            (reference) =>
              reference.reference,
          ),
        ).toEqual([
          "GET_EVIDENCE_BUNDLE",
          "GET_CONTENT",
          "GET_RUNTIME",
          "GET_FILE_EVIDENCE",
        ]);

      },
    );


    it(
      "rejects an invalid request",
      async () => {

        const supply =
          new CouncilAutonomousEvidenceSupply();


        const result =
          await supply.supply({

            requester:
              "",

            checkpoint:
              "MCK-BI-CANH-CONSULTATION-015",

            workId:
              "INVALID-WORK-001",


            question:
              "What evidence is currently available?",

            securityContext:
  createTestSecurityContext(),
          });


        expect(
          result.accepted,
        ).toBe(
          false,
        );


        expect(
          result.availability,
        ).toBe(
          "UNAVAILABLE",
        );


        expect(
          result.grounding,
        ).toBe(
          "UNGROUNDED",
        );


        expect(
          result.evidence,
        ).toBeNull();

      },
    );

  },
);
