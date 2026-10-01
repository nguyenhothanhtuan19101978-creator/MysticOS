import { describe, expect, it } from "vitest";

import {
  bootCommunication,
} from "../bootCommunication";

import {
  queryBus,
} from "../../../communication";

import type {
  CouncilWorkResult,
} from "../../../council/work/CouncilWorkContract";

import {
  createTestSecurityContext,
} from "../../../security/context/__tests__/createTestSecurityContext";

import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../bicanh/evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";

describe(
  "bootCommunication Council Work OBSERVED production",
  () => {

    it(
      "autonomously reaches decision-ready Reality through the production boundary",
      async () => {

        document.body.innerHTML = `
          <main data-mystic-reality="true">
            <div>Reality Surface</div>
          </main>
        `;

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);

        const result =
          await queryBus.executeAsync<CouncilWorkResult>({
            name:
              "GET_BICANH_COUNCIL_WORK",

            payload: {
              requester:
                "COUNCIL-INTEGRATION-OBSERVED",

              workId:
                "MCK-BI-CANH-CONSULTATION-016.3",

              objective:
                "Verify autonomous Council Work reaches decision-ready Reality.",

              question:
                "Can Council Work autonomously acquire authoritative Bí Cảnh evidence, inspect Reality, and reach a decision-ready context?",
              resource:
  "http://localhost:5173/evidence/MCK-BI-CANH-CONSULTATION-RESOURCE-001.txt",
              checkpoint:
                "MCK-BI-CANH-CONSULTATION-016.3",

              securityContext:
                createTestSecurityContext(),
            },
          });


        console.log(
          "=== OBSERVED COUNCIL WORK ===",
        );

        console.dir(
          result,
          { depth: null },
        );


        expect(result)
          .toBeDefined();

        expect(result.kind)
          .toBe("COUNCIL_WORK");

        expect(result.workId)
          .toBe(
            "MCK-BI-CANH-CONSULTATION-016.3",
          );

        expect(result.status)
          .toBe("COMPLETED");

        expect(result.iterations.length)
          .toBeGreaterThanOrEqual(1);


        expect(
          result.finalResponse.reality,
        )
          .toBeDefined();

        expect(
          result.finalResponse.reality
            ?.assessment,
        )
          .toBe("OBSERVED");

        expect(
          result.finalResponse.reality
            ?.decisionReady,
        )
          .toBe(true);


        expect(
          result.finalResponse
            .evidenceContent,
        )
          .not
          .toBeNull();

        expect(
          result.finalResponse
            .evidenceSnapshot,
        )
          .not
          .toBeNull();

        expect(
  result.finalResponse.fileEvidenceContent,
)
.toContain(
  "COUNCIL_CUSTOM_RESOURCE_SENTINEL_001",
);


        expect(
          result.finalResponse
            .nextWork,
        )
          .toHaveLength(0);


        expect(
          result.iterations[
            result.iterations.length - 1
          ].continuation,
        )
          .toBeNull();

      },
    );

  },
);