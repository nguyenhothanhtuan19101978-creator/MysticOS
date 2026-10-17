import { describe, expect, it } from "vitest";

import { CouncilDecisionDemandRuntime } from "../CouncilDecisionDemandRuntime";

import { CouncilDecisionDemandQueue } from "../CouncilDecisionDemandSource";

import type { CouncilDecisionDemand } from "../CouncilDecisionDemandContract";

import type { SecurityContext } from "../../../security/context/SecurityContextTypes";

import type {
  CouncilBicanhAutonomousEvidenceWorkResponse,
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

  return {

    kind:
      "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK",

    workId:
      demand.demandId,

    objective:
      "COUNCIL_DECISION_DEMAND",

    checkpoint:
      "LIVE",

    assessment:
      "OBSERVED",

    severity:
      "INFO",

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

      complete:
        true,

      available:
        true,

      reasons:
        [],
    },


    remembered:
      true,


    decisionContext:
    {
      kind:
        "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",

      workId:
        demand.demandId,

      objective:
        "COUNCIL_DECISION_DEMAND",

      checkpoint:
        "LIVE",

      question:
        demand.question,

      assessment:
        "SUFFICIENT",

      severity:
        "LOW",

      decisionReady:
        true,

      dashboardSnapshot:
        null,

      codeEvidence:
        [],

    } as unknown,


    workingMemoryEntry:
    {
      kind:
        "COUNCIL_DECISION_CONTEXT_WORKING_MEMORY",

      requester:
        demand.requester,

      workId:
        demand.demandId,

      objective:
        "COUNCIL_DECISION_DEMAND",

      checkpoint:
        "LIVE",

      question:
        demand.question,

      assessment:
        "SUFFICIENT",

      severity:
        "LOW",

      decisionReady:
        true,

      context:
        {} as unknown,

      rememberedAt:
        new Date().toISOString(),

    } as unknown,


    evidenceContent:
      null,

    fileEvidenceContent:
      null,


    summary:
      "Authoritative evidence prepared.",


    lifecycle:
    {
      state:
        "COMPLETED",

    } as unknown,


    createdAt:
      new Date().toISOString(),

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
          Array<Record<string, unknown>> =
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

            } as unknown,


            authorization:
            {
              invoke(request) {


                authorizationRequests.push(
                  request as {
                    demand: CouncilDecisionDemand;
                    securityContext: SecurityContext;
                    evidenceWork: CouncilBicanhAutonomousEvidenceWorkResponse;
                  },
                );


                return {

                  authorization:
                  {
                    state:
                      "AUTHORIZED",

                    authorized:
                      true,
                  },


                  handoff:
                    {} as unknown,

                };

              },

            } as unknown,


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
            assessment: "SUFFICIENT",
            decisionReady: true,
          },
          workingMemoryEntry: {
            kind: "COUNCIL_DECISION_CONTEXT_WORKING_MEMORY",
            requester: demand.requester,
            workId: demand.demandId,
            question: demand.question,
            assessment: "SUFFICIENT",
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

            } as unknown,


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

            } as unknown,


            authorization:
            {
              invoke() {

                authorizationInvoked =
                  true;

                return {} as unknown;

              },

            } as unknown,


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

            } as unknown,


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

                  },


                  handoff:
                    {} as unknown,

                };

              },

            } as unknown,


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
