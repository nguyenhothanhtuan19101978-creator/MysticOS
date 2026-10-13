import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext.js";
import {
  describe,
  expect,
  it,
} from "vitest";


import {
  CouncilBicanhEvidenceRetrievalService,
} from "../CouncilBicanhEvidenceRetrievalService.js";


import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../NodeCouncilBicanhEvidenceFileProvider.js";


describe(
  "MCK-BI-CANH-EVIDENCE-RETRIEVAL-001.2",
  () => {

    it(
      "can retrieve MysticOS source evidence",
      async () => {

        const service =
          new CouncilBicanhEvidenceRetrievalService(
            new NodeCouncilBicanhEvidenceFileProvider(),
          );


        const result =
          await service.retrieve({
            securityContext: createTestSecurityContext(),
            requester:
              "COUNCIL",

            resource:
              "http://localhost:5173/src/App.tsx",

          });


        expect(
          result.source,
        ).toBe(
          "BICANH",
        );


        expect(
          result.capability,
        ).toBe(
          "GET_FILE_EVIDENCE",
        );


        expect(
          result.available,
        ).toBe(
          true,
        );


        expect(
          result.evidence?.content,
        ).toBeTruthy();


      },
    );

  },
);



