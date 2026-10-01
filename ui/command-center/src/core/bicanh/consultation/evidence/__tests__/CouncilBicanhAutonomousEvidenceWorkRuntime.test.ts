import {
  describe,
  expect,
  it,

} from "vitest";


import {
  CouncilBicanhAutonomousEvidenceWorkRuntime,
} from "../CouncilBicanhAutonomousEvidenceWorkRuntime";


import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";
import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";

describe(
  "MCK-BI-CANH-AUTONOMY-001.3 � Autonomous Work Execution Runtime",
  () => {

    it(
      "executes autonomous evidence work from CREATED to RUNNING to COMPLETED",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);


        const runtime =
          new CouncilBicanhAutonomousEvidenceWorkRuntime();


        const workId =
          "MCK-BI-CANH-AUTONOMY-001.3-WORK-001";


        const objective =
          "Council autonomously executes live B� C?nh evidence work without manual content extraction.";


        const result =
          await runtime.execute({

            workId,

            objective,

            requester:
              "COUNCIL",

            checkpoint:
              "MCK-BI-CANH-AUTONOMY-001.3",

            question:
              "Can Council autonomously execute the complete B� C?nh evidence work lifecycle?",
            securityContext:
               createTestSecurityContext(),
          });


        expect(result)
          .not
          .toBeNull();


        expect(result.work.workId)
          .toBe(workId);


        expect(result.work.objective)
          .toBe(objective);


        expect(result.lifecycle.workId)
          .toBe(workId);


        expect(result.lifecycle.objective)
          .toBe(objective);


        expect(result.lifecycle.status)
          .toBe("COMPLETED");


        expect(result.lifecycle.createdAt)
          .toBeTruthy();


        expect(result.lifecycle.startedAt)
          .toBeTruthy();


        expect(result.lifecycle.completedAt)
          .toBeTruthy();


        expect(result.work.decisionContext)
          .toBeTruthy();


        expect(result.work.workingMemoryEntry)
          .toBeTruthy();

      },

    );


    it(
      "keeps lifecycle identity available after autonomous execution",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);


        const runtime =
          new CouncilBicanhAutonomousEvidenceWorkRuntime();


        const workId =
          "MCK-BI-CANH-AUTONOMY-001.3-WORK-002";


        const objective =
          "Verify autonomous lifecycle identity remains addressable after execution.";


        await runtime.execute({

          workId,

          objective,

          requester:
            "COUNCIL",

          checkpoint:
            "MCK-BI-CANH-AUTONOMY-001.3",

          question:
            "Does the autonomous work remain addressable by workId?",
          securityContext:
           createTestSecurityContext(),
        });


        const lifecycle =
          runtime.getLifecycle(
            workId,
          );


        expect(lifecycle)
          .not
          .toBeNull();


        expect(lifecycle!.workId)
          .toBe(workId);


        expect(lifecycle!.objective)
          .toBe(objective);


        expect(lifecycle!.status)
          .toBe("COMPLETED");

      },

    );

  },

);



