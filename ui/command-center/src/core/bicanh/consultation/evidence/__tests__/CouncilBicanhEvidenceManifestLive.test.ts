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
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";

import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";


describe(
  "MCK-BI-CANH-CONSULTATION-013.4 ï¿½ Council Live Evidence Manifest",
  () => {

    it(
      "Council requests live evidence manifest through Bï¿½ C?nh communication",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);
        document.body.innerHTML = `
  <main>
    <h1>MysticOS</h1>
    <p>Council Live Evidence</p>
    <button type="button">Consultation</button>
  </main>
`;



        const response =
          await queryBus.executeAsync<{
            source:
              "BICANH";

            capability:
              "GET_EVIDENCE_MANIFEST";

            available:
              boolean;

            manifest: {

              kind:
                "COUNCIL_BICANH_EVIDENCE_MANIFEST";

              checkpoint:
                string;

              capturedAt:
                string;

              sources:
                readonly string[];

              capabilities:
                readonly string[];

              complete:
                boolean;

            };

            retrievedAt:
              string;

          }>({

            name:
              "GET_EVIDENCE_MANIFEST",

            payload: {

              requester:
                "COUNCIL",

              checkpoint:
                "LIVE",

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
          response,
        )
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
            "GET_EVIDENCE_MANIFEST",
          );
        expect(
          response?.available,
        )
          .toBe(
            true,
          );


        expect(
          response?.manifest,
        )
          .toBeDefined();


        expect(
          response?.manifest.kind,
        )
          .toBe(
            "COUNCIL_BICANH_EVIDENCE_MANIFEST",
          );


        expect(
          response?.manifest.checkpoint,
        )
          .toBe(
            "LIVE",
          );


        expect(
          response?.manifest.sources,
        )
          .toEqual([
            "BICANH_CONTENT",
            "BICANH_RUNTIME",
            "BICANH_FILE_EVIDENCE",
          ]);


        expect(
          response?.manifest.capabilities,
        )
          .toEqual([
            "GET_CONTENT",
            "GET_RUNTIME",
            "GET_FILE_EVIDENCE",
          ]);


        expect(
          response?.manifest.complete,
        )
          .toBe(
            true,
          );



      },
    );

  },
);
it(
  "fails closed when Council does not specify an evidence resource",
  async () => {

    await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);

    await expect(
      queryBus.executeAsync({
        name:
          "GET_EVIDENCE_MANIFEST",

        payload: {

          requester:
            "COUNCIL",

          checkpoint:
            "MCK-BI-CANH-CONSULTATION-013.4-RESOURCE-BOUNDARY",

          securityContext: {
            ...createTestSecurityContext(),

            authorization: {
              capabilities: [
                "EVIDENCE_READ",
              ],
            },

          },

        },

      }),
    )
      .rejects
      .toThrow(
        "Council Evidence Bundle requires an evidence resource",
      );

  },
);




