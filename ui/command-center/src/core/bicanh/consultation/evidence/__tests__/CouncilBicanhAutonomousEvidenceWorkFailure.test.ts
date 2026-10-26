import {
  describe,
  expect,
  it,
} from "vitest";


import {
  CouncilBicanhAutonomousEvidenceWorkRuntime,
} from "../CouncilBicanhAutonomousEvidenceWorkRuntime";


import {
  CouncilBicanhAutonomousEvidenceWorkInvocation,
} from "../CouncilBicanhAutonomousEvidenceWorkInvocation";
import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";

class FailingCouncilBicanhAutonomousEvidenceWorkInvocation
  extends CouncilBicanhAutonomousEvidenceWorkInvocation {

  private readonly failureReason:
    string;


  constructor(
    failureReason:
      string,
  ) {

    super();

    this.failureReason =
      failureReason;

  }


  override async invoke(
    _request:
      Parameters<
        CouncilBicanhAutonomousEvidenceWorkInvocation["invoke"]
      >[0],
  ):
    Promise<
      Awaited<
        ReturnType<
          CouncilBicanhAutonomousEvidenceWorkInvocation["invoke"]
        >
      >
    > {

    void _request;

    throw new Error(
      this.failureReason,
    );

  }

}


describe(
  "MCK-BI-CANH-AUTONOMY-001.4 — Autonomous Work Failure",
  () => {

    it(
      "preserves work identity when autonomous evidence work fails",
      async () => {

        const failureReason =
          "Injected autonomous evidence failure for lifecycle validation.";


        const failingWork =
          new FailingCouncilBicanhAutonomousEvidenceWorkInvocation(
            failureReason,
          );


        const runtime =
          new CouncilBicanhAutonomousEvidenceWorkRuntime(
            failingWork,
          );


        const workId =
          "MCK-BI-CANH-AUTONOMY-001.4-WORK-001";


        const objective =
          "Verify autonomous evidence work preserves identity when execution fails.";


        await expect(
          runtime.execute({

            workId,

            objective,

            requester:
              "COUNCIL",

            checkpoint:
              "MCK-BI-CANH-AUTONOMY-001.4",

            question:
              "Does failed autonomous evidence work preserve its identity?",
            securityContext:
                createTestSecurityContext(),
          }),
        )
          .rejects
          .toThrow(
            failureReason,
          );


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
          .toBe("FAILED");


        expect(lifecycle!.createdAt)
          .toBeTruthy();


        expect(lifecycle!.startedAt)
          .toBeTruthy();


        expect(lifecycle!.failureReason)
          .toBe(failureReason);


        expect(lifecycle!.completedAt)
          .toBeUndefined();

      },

    );


    it(
      "keeps failed lifecycle addressable by workId",
      async () => {

        const failingWork =
          new FailingCouncilBicanhAutonomousEvidenceWorkInvocation(
            "Autonomous evidence execution unavailable.",
          );


        const runtime =
          new CouncilBicanhAutonomousEvidenceWorkRuntime(
            failingWork,
          );


        const workId =
          "MCK-BI-CANH-AUTONOMY-001.4-WORK-002";


        const objective =
          "Verify failed autonomous work remains addressable after execution failure.";


        await expect(
          runtime.execute({

            workId,

            objective,

            requester:
              "COUNCIL",

            checkpoint:
              "MCK-BI-CANH-AUTONOMY-001.4",

            question:
              "Does failed autonomous work remain addressable?",
            securityContext:
               createTestSecurityContext(),

          }),
        )
          .rejects
          .toThrow();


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
          .toBe("FAILED");


        expect(lifecycle!.failureReason)
          .toBe(
            "Autonomous evidence execution unavailable.",
          );


        expect(lifecycle!.completedAt)
          .toBeUndefined();

      },

    );

  },

);
