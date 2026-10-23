import { describe, expect, it } from "vitest";

import { CouncilDecisionDemandRuntime } from "../CouncilDecisionDemandRuntime";

import { CouncilDecisionDemandQueue } from "../CouncilDecisionDemandSource";

import type { CouncilDecisionDemand } from "../CouncilDecisionDemandContract";

import type { SecurityContext } from "../../../security/context/SecurityContextTypes";

import type {
  CouncilBicanhAutonomousEvidenceWorkResponse,
} from "../../../bicanh/consultation/evidence/CouncilBicanhAutonomousEvidenceWorkContract";

import type {
  CouncilBicanhAutonomousEvidenceWorkRequest,
} from "../../../bicanh/consultation/evidence/CouncilBicanhAutonomousEvidenceWorkContract";


const demand: CouncilDecisionDemand = {
  demandId:
    "decision-demand-runtime-001",

  requester:
    "FOUNDER",

  question:
    "Should Council authorize this action?",

  reason:
    "Explicit governance review is required.",
};


const securityContext =
{
  status: "VALID",

  authentication: {
    status: "AUTHENTICATED",
  },

  session: {
    status: "ACTIVE",
  },

  authorization: {
    capabilities: [
      "EVIDENCE_READ",
    ],
  },

} as unknown as SecurityContext;



function createEvidenceWork():
  CouncilBicanhAutonomousEvidenceWorkResponse {

  const createdAt =
    new Date().toISOString();

  const decisionContext =
  {
    kind: "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",
    requester: demand.requester,
    workId: demand.demandId,
    objective: "COUNCIL_DECISION_DEMAND",
    checkpoint: "LIVE",
    resource: "council://decision-demand-runtime-001",
    question: demand.question,
    assessment: "OBSERVED",
    severity: "INFO",
    decisionReady: true,
    realityDiagnostics: {
      runtimeRendering: false,
      runtimeOnline: true,
      runtimeHealthErrors: [],
      runtimeHealthWarnings: [],
    },
    dashboardSnapshot: null,
    fileEvidenceContent: null,
    createdAt,
  } as const;

  const workingMemoryEntry =
  {
    kind: "COUNCIL_DECISION_CONTEXT_WORKING_MEMORY",
    requester: demand.requester,
    workId: demand.demandId,
    objective: "COUNCIL_DECISION_DEMAND",
    checkpoint: "LIVE",
    question: demand.question,
    assessment: decisionContext.assessment,
    severity: decisionContext.severity,
    decisionReady: true,
    context: decisionContext,
    rememberedAt: createdAt,
  } as const;

  return {
    kind: "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK",
    workId: demand.demandId,
    objective: "COUNCIL_DECISION_DEMAND",
    checkpoint: "LIVE",
    assessment: decisionContext.assessment,
    severity: decisionContext.severity,
    decisionReady: true,
    evidenceAvailable: true,
    authority: {
      state: "AUTHORITATIVE",
      authoritative: true,
      complete: true,
      available: true,
      reasons: [],
    },
    remembered: true,
    decisionContext,
    workingMemoryEntry,
    evidenceContent: null,
    fileEvidenceContent: null,
    summary: "Authoritative evidence prepared.",
    lifecycle: {
      workId: demand.demandId,
      objective: "COUNCIL_DECISION_DEMAND",
      status: "COMPLETED",
      createdAt,
      completedAt: createdAt,
    },
    createdAt,
  };
}


describe(
  "CouncilDecisionDemandRuntime",
  () => {


    it(
      "consumes a demand and sends canonical evidence to authorization",
      async () => {


        const queue =
          new CouncilDecisionDemandQueue();

        const canonicalEvidenceWork = createEvidenceWork();



        const evidenceRequests:
          CouncilBicanhAutonomousEvidenceWorkRequest[] =
          [];



        const authorizationRequests:
          Array<{
            demand: CouncilDecisionDemand;
            securityContext: SecurityContext;
            evidenceWork: CouncilBicanhAutonomousEvidenceWorkResponse;
          }> =
          [];



        const runtime =
          new CouncilDecisionDemandRuntime({

            demandSource:
              queue,


            evidenceWork:
            {
              async invoke(request) {

                evidenceRequests.push(
                  request,
                );

                return canonicalEvidenceWork;

              },

            },


            authorization:
            {
              invoke(request) {


                authorizationRequests.push(
                  request,
                );


                return {

                  authorization:
                  {
                    state:
                      "AUTHORIZED",

                    authorized:
                      true,

                    reason:
                      "Test authorization accepted.",
                  },


                  handoff: null,

                };

              },

            },


            securityContextProvider:
              () => securityContext,

          });



        runtime.start();


        queue.publish(
          demand,
        );


        await new Promise(
          resolve =>
            setTimeout(resolve, 0),
        );



        expect(evidenceRequests)
          .toHaveLength(1);



        expect(evidenceRequests[0])
          .toMatchObject({

            workId:
              demand.demandId,

            objective:
              "COUNCIL_DECISION_DEMAND",

            requester:
              demand.requester,

            checkpoint:
              "LIVE",

            question:
              demand.question,

            securityContext,

          });



        expect(authorizationRequests)
          .toHaveLength(1);



        expect(authorizationRequests[0])
          .toMatchObject({

            demand,

            securityContext,

          });



        expect(
          authorizationRequests[0].evidenceWork,
        )
          .toMatchObject({

            kind:
              "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK",

            workId:
              demand.demandId,

            objective:
              "COUNCIL_DECISION_DEMAND",

            checkpoint:
              "LIVE",

            decisionReady:
              true,

            evidenceAvailable:
              true,


            authority:
            {
              state:
                "AUTHORITATIVE",

              authoritative:
                true,
            },


          });



        const authorizedEvidence = authorizationRequests[0].evidenceWork;

        expect(authorizedEvidence).toMatchObject({
          decisionContext: {
            kind: "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",
            workId: demand.demandId,
            question: demand.question,
            assessment: "OBSERVED",
            decisionReady: true,
          },
          workingMemoryEntry: {
            kind: "COUNCIL_DECISION_CONTEXT_WORKING_MEMORY",
            requester: demand.requester,
            workId: demand.demandId,
            question: demand.question,
            assessment: "OBSERVED",
            decisionReady: true,
          },
        });

        expect(authorizedEvidence).toBe(canonicalEvidenceWork);
        expect(queue.size())
          .toBe(0);


        runtime.stop();

      },
    );



    it(
      "does not consume a demand without valid security",
      async () => {

        const queue =
          new CouncilDecisionDemandQueue();


        let evidenceInvoked =
          false;



        const runtime =
          new CouncilDecisionDemandRuntime({

            demandSource:
              queue,


            evidenceWork:
            {
              async invoke() {

                evidenceInvoked =
                  true;

                return createEvidenceWork();

              },

            },


            securityContextProvider:
              () =>
                ({
                  ...securityContext,
                  status:
                    "INVALID",

                }) as SecurityContext,

          });



        runtime.start();


        queue.publish(
          demand,
        );


        await new Promise(
          resolve =>
            setTimeout(resolve,0),
        );



        expect(evidenceInvoked)
          .toBe(false);


        expect(queue.size())
          .toBe(1);


        runtime.stop();

      },
    );



    it(
      "does not authorize when canonical evidence work fails",
      async () => {


        const queue =
          new CouncilDecisionDemandQueue();


        let authorizationInvoked =
          false;



        const runtime =
          new CouncilDecisionDemandRuntime({

            demandSource:
              queue,


            evidenceWork:
            {
              async invoke() {

                throw new Error(
                  "evidence acquisition failed",
                );

              },

            },


            authorization:
            {
              invoke() {

                authorizationInvoked =
                  true;

                return {
                  authorization: {
                    state: "BLOCKED",
                    authorized: false,
                    reason: "Evidence acquisition failed.",
                  },
                  handoff: null,
                };

              },

            },


            securityContextProvider:
              () => securityContext,

          });



        runtime.start();


        queue.publish(
          demand,
        );


        await new Promise(
          resolve =>
            setTimeout(resolve,0),
        );


        expect(authorizationInvoked)
          .toBe(false);


        runtime.stop();

      },
    );



    it(
      "stops processing after stop",
      async () => {


        const queue =
          new CouncilDecisionDemandQueue();


        let evidenceInvoked =
          0;



        const runtime =
          new CouncilDecisionDemandRuntime({

            demandSource:
              queue,


            evidenceWork:
            {
              async invoke() {

                evidenceInvoked += 1;

                return createEvidenceWork();

              },

            },


            authorization:
            {
              invoke() {

                return {

                  authorization:
                  {
                    state:
                      "AUTHORIZED",

                    authorized:
                      true,

                    reason:
                      "Test authorization accepted.",

                  },


                  handoff: null,

                };

              },

            },


            securityContextProvider:
              () => securityContext,

          });



        runtime.start();

        runtime.stop();



        queue.publish(
          demand,
        );


        await new Promise(
          resolve =>
            setTimeout(resolve,0),
        );



        expect(evidenceInvoked)
          .toBe(0);


        expect(queue.size())
          .toBe(1);


      },
    );


  },
);
