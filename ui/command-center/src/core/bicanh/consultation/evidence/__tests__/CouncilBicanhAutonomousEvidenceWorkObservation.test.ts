import {
  describe,
  expect,
  it,
  vi,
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

describe(
  "MCK-BI-CANH-AUTONOMY-001.5 — Autonomous Work Observation",
  () => {

    it(
      "returns null for an unknown workId",
      () => {

        const runtime =
          new CouncilBicanhAutonomousEvidenceWorkRuntime();


        const lifecycle =
          runtime.getLifecycle(
            "MCK-BI-CANH-AUTONOMY-001.5-UNKNOWN",
          );


        expect(lifecycle)
          .toBeNull();

      },
    );


    it(
      "observes completed lifecycle without executing the work again",
      async () => {

        const workId =
          "MCK-BI-CANH-AUTONOMY-001.5-WORK-001";


        const objective =
          "Verify completed autonomous evidence work remains observable by workId.";


        const checkpoint =
          "MCK-BI-CANH-AUTONOMY-001.5";


        const createdAt =
          new Date().toISOString();


        const context = {

          kind:
            "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT" as const,

          requester:
            "COUNCIL",

          workId,

          objective,

          checkpoint,

          resource:
            checkpoint,

          assessment:
            "OBSERVED" as const,

          severity:
            "INFO" as const,

          question:
            "Can completed autonomous evidence work be observed without re-execution?",

          decisionReady:
            true,

          dashboardSnapshot:
            null,

          fileEvidenceContent:
            "COUNCIL_EVIDENCE_SENTINEL_001",

          realityDiagnostics: {

            runtimeRendering:
              true,

            runtimeOnline:
              true,

            runtimeHealthErrors:
              [],

            runtimeHealthWarnings:
              [],

          },

          createdAt,

        };


        const workingMemoryEntry = {

          kind:
            "COUNCIL_DECISION_CONTEXT_WORKING_MEMORY" as const,

          requester:
            "COUNCIL",

          workId,

          objective,

          checkpoint,

          question:
            context.question,

          assessment:
            context.assessment,

          severity:
            context.severity,

          decisionReady:
            context.decisionReady,

          context,

          rememberedAt:
            createdAt,

        };


        const completedResponse = {

          kind:
            "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK" as const,

          workId,

          objective,

          checkpoint,

          resource:
            checkpoint,

          assessment:
            context.assessment,

          severity:
            context.severity,

          decisionReady:
            true,

          evidenceAvailable:
            true,

          evidenceContent:
            null,

          fileEvidenceContent:
            null,

          remembered:
            true,

          decisionContext:
            context,

          workingMemoryEntry,

          summary:
            "Test fixture completed autonomous evidence work.",

          lifecycle: {

            workId,

            objective,

            status:
              "COMPLETED" as const,

            createdAt,

            startedAt:
              createdAt,

            completedAt:
              createdAt,

          },

          createdAt,

        };


        const work =
          new CouncilBicanhAutonomousEvidenceWorkInvocation();


        const invokeSpy =
          vi.spyOn(
            work,
            "invoke",
          )
            .mockResolvedValue(
              completedResponse,
            );


        const runtime =
          new CouncilBicanhAutonomousEvidenceWorkRuntime(
            work,
          );


        await runtime.execute({

          workId,

          objective,

          requester:
            "COUNCIL",

          checkpoint,

          question:
            context.question,
          securityContext:
            createTestSecurityContext(),

        });


        expect(invokeSpy)
          .toHaveBeenCalledTimes(1);


        const observed =
          runtime.getLifecycle(
            workId,
          );


        expect(observed)
          .not
          .toBeNull();


        expect(observed!.workId)
          .toBe(workId);


        expect(observed!.objective)
          .toBe(objective);


        expect(observed!.status)
          .toBe("COMPLETED");


        expect(observed!.createdAt)
          .toBeTruthy();


        expect(observed!.startedAt)
          .toBeTruthy();


        expect(observed!.completedAt)
          .toBeTruthy();


        expect(invokeSpy)
          .toHaveBeenCalledTimes(1);

      },
    );


    it(
      "preserves failed lifecycle observation",
      async () => {

        const failureReason =
          "Autonomous evidence execution unavailable.";


        class FailingWork
          extends CouncilBicanhAutonomousEvidenceWorkInvocation {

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
              failureReason,
            );

          }

        }


        const runtime =
          new CouncilBicanhAutonomousEvidenceWorkRuntime(
            new FailingWork(),
          );


        const workId =
          "MCK-BI-CANH-AUTONOMY-001.5-WORK-002";


        const objective =
          "Verify failed autonomous evidence work remains observable by workId.";


        await expect(
          runtime.execute({

            workId,

            objective,

            requester:
              "COUNCIL",

            checkpoint:
              "MCK-BI-CANH-AUTONOMY-001.5",

            question:
              "Can failed autonomous evidence work still be observed?",
            securityContext:
  createTestSecurityContext(),

          }),
        )
          .rejects
          .toThrow(
            failureReason,
          );


        const observed =
          runtime.getLifecycle(
            workId,
          );


        expect(observed)
          .not
          .toBeNull();


        expect(observed!.workId)
          .toBe(workId);


        expect(observed!.objective)
          .toBe(objective);


        expect(observed!.status)
          .toBe("FAILED");


        expect(observed!.failureReason)
          .toBe(failureReason);


        expect(observed!.createdAt)
          .toBeTruthy();


        expect(observed!.startedAt)
          .toBeTruthy();


        expect(observed!.completedAt)
          .toBeUndefined();

      },
    );

  },
);
