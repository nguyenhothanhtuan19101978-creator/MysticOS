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

import { NodeCouncilBicanhEvidenceFileProvider } from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";
describe(
  "MCK-BI-CANH-DASHBOARD-READ-002 Council reads live dashboard reader",
  () => {

    it(
      "reads read-live-dashboard.mjs through file evidence",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);

        const invocation =
          new CouncilBicanhEvidenceRetrievalInvocation();

        const response =
          await invocation.invoke({
            securityContext: createTestSecurityContext(),            requester: "COUNCIL",

            resource:
              "http://localhost:5173/evidence/read-live-dashboard.mjs",
          });

        expect(response)
          .not
          .toBeNull();

        expect(response?.source)
          .toBe("BICANH");

        expect(response?.capability)
          .toBe("GET_FILE_EVIDENCE");

        expect(response?.available)
          .toBe(true);

        expect(response?.evidence?.kind)
          .toBe("FILE_CONTENT");

        expect(response?.evidence?.content)
  .toContain('import { chromium } from "playwright"');

expect(response?.evidence?.content)
  .toContain("page.evaluate");

expect(response?.evidence?.content)
  .toContain("COUNCIL LIVE DASHBOARD");

        expect(response?.evidence?.content)
          .toContain("chromium");

        console.log(
          "=== COUNCIL READ-LIVE-DASHBOARD SOURCE ===",
        );

        console.log(
          response?.evidence?.content,
        );

      },
    );

  },
);


