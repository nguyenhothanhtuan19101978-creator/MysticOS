import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";
import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";
import {
  describe,
  expect,
  it,
} from "vitest";


import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";


import {
  CouncilBicanhEvidenceRetrievalInvocation,
} from "../CouncilBicanhEvidenceRetrievalInvocation";


describe(
  "MCK-BI-CANH-EVIDENCE-RETRIEVAL-001.3 Council Live Retrieval",
  () => {

    it(
      "Council retrieves file evidence through BÃ­ Cáº£nh",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);


        const invocation =
          new CouncilBicanhEvidenceRetrievalInvocation();


        const response =
          await invocation.invoke({
            securityContext: createTestSecurityContext(),
            requester:
              "COUNCIL",

            resource:
  "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

          });


        expect(response)
          .not
          .toBeNull();


        expect(
          response?.source,
        )
          .toBe(
            "BICANH",
          );


        expect(
          response?.capability,
        )
          .toBe(
            "GET_FILE_EVIDENCE",
          );


        expect(
          response?.available,
        )
          .toBe(true);


        expect(
          response?.evidence?.kind,
        )
          .toBe(
            "FILE_CONTENT",
          );


        expect(
          response?.evidence?.content,
        )
          .toContain(
            "COUNCIL_EVIDENCE_SENTINEL_001",
          );

      },

    );

  },
);





