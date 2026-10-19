
import {
  describe,
  expect,
  it,
} from "vitest";


import {
  BicanhFileRetrievalAdapter,
} from "../BicanhFileRetrievalAdapter.js";


describe(
  "MCK-BI-CANH-EVIDENCE-RETRIEVAL-004",
  () => {

    it(
      "Council can request file evidence",
      async () => {

        const adapter =
          new BicanhFileRetrievalAdapter();


        const evidence =
          await adapter.retrieve({

            requester:
              "COUNCIL",

            path:
              "src/App.tsx",

          });


        expect(
          evidence.kind,
        )
          .toBe(
            "BICANH_FILE_CONTENT_EVIDENCE",
          );


        expect(
          evidence.path,
        )
          .toBe(
            "src/App.tsx",
          );

      },
    );

  },
);