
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
  "MCK-BI-CANH-AUTONOMY-001.6 — Autonomous Work Observation Snapshot",
  () => {

    it(
      "returns null for an unknown workId",
      () => {

        const runtime =
          new CouncilBicanhAutonomousEvidenceWorkRuntime();


        expect(
          runtime.getObservation(
            "MCK-BI-CANH-AUTONOMY-001.6-UNKNOWN",
          ),
        )
          .toBeNull();

      },
    );


    it(
      "returns an observation snapshot without executing work again",
      async () => {

        const workId =
          "MCK-BI-CANH-AUTONOMY-001.6-WORK-001";


        const objective =
          "Verify autonomous evidence work can be observed as a stable snapshot without re-execution.";


        const work =
          new CouncilBicanhAutonomousEvidenceWorkInvocation();


        const context = {

          kind:
            "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT" as const,

          requester:
            "COUNCIL",

          workId,

          objective,

          checkpoint:
            "MCK-BI-CANH-AUTONOMY-001.6",

          resource:
            "MCK-BI-CANH-AUTONOMY-001.6",

          assessment:
            "OBSERVED" as const,

          severity:
            "INFO" as const,

          question:
            "Can autonomous evidence work be observed without re-execution?",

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

          createdAt:
            new Date().toISOString(),

        };


        const rememberedAt =
          new Date().toISOString();


        const completedResponse = {

          kind:
            "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK" as const,

          workId,

          objective,

          checkpoint:
            context.checkpoint,

          assessment:
            context.assessment,

          severity:
            context.severity,

          decisionReady:
            true,

          evidenceAvailable:
            true,

          fileEvidenceContent:
            "COUNCIL_EVIDENCE_SENTINEL_001",

          remembered:
            true,

          decisionContext:
            context,

          workingMemoryEntry: {

            kind:
              "COUNCIL_DECISION_CONTEXT_WORKING_MEMORY" as const,

            requester:
              "COUNCIL",

            workId,

            objective:
              objective,

            checkpoint:
              context.checkpoint,

            question:
              context.question,

            assessment:
              context.assessment,

            severity:
              context.severity,

            decisionReady:
              true,

            context,

            rememberedAt,

          },

          evidenceContent:
            null,

          summary:
            "Test fixture completed autonomous evidence work.",

          lifecycle: {

            workId,

            objective,

            status:
              "COMPLETED" as const,

            createdAt:
              rememberedAt,

            startedAt:
              rememberedAt,

            completedAt:
              rememberedAt,

          },

          createdAt:
            rememberedAt,

        };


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

          checkpoint:
            context.checkpoint,

          question:
            context.question,
          securityContext:
             createTestSecurityContext(),  

        });


        expect(invokeSpy)
          .toHaveBeenCalledTimes(1);


        const observation =
          runtime.getObservation(
            workId,
          );


        expect(observation)
          .not
          .toBeNull();


        expect(observation!.workId)
          .toBe(workId);


        expect(observation!.objective)
          .toBe(objective);


        expect(observation!.status)
          .toBe("COMPLETED");


        expect(observation!.createdAt)
          .toBeTruthy();


        expect(observation!.startedAt)
          .toBeTruthy();


        expect(observation!.completedAt)
          .toBeTruthy();


        expect(observation!.observedAt)
          .toBeTruthy();


        expect(invokeSpy)
          .toHaveBeenCalledTimes(1);

      },
    );


    it(
      "preserves failure state in an observation snapshot",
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


        const workId =
          "MCK-BI-CANH-AUTONOMY-001.6-WORK-002";


        const runtime =
          new CouncilBicanhAutonomousEvidenceWorkRuntime(
            new FailingWork(),
          );


        await expect(
          runtime.execute({

            workId,

            objective:
              "Verify failed autonomous evidence work remains observable as a snapshot.",

            requester:
              "COUNCIL",

            checkpoint:
              "MCK-BI-CANH-AUTONOMY-001.6",

            question:
              "Can failed autonomous evidence work be observed?",
            securityContext:
              createTestSecurityContext(),  

          }),
        )
          .rejects
          .toThrow(
            failureReason,
          );


        const observation =
          runtime.getObservation(
            workId,
          );


        expect(observation)
          .not
          .toBeNull();


        expect(observation!.status)
          .toBe("FAILED");


        expect(observation!.failureReason)
          .toBe(failureReason);


        expect(observation!.observedAt)
          .toBeTruthy();

      },
    );

  },
);
