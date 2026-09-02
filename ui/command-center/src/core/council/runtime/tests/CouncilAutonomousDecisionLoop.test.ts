import { describe, it, expect, vi } from "vitest";


import {
  CouncilAutonomousDecisionLoop,
} from "../CouncilAutonomousDecisionLoop";


import {
  councilConsultationChannelRuntime,
} from "../../../bicanh/consultation/channel/CouncilConsultationChannelRuntime";




describe(
  "MCK-COUNCIL-AUTONOMOUS-LOOP-001.1 Council Autonomous Decision Loop",
  () => {


    it(
      "Council should consult Bí Cảnh, create decision and remember history",
      async () => {


        const channel =
          councilConsultationChannelRuntime.current();



        const mockEvidenceWork = {

          kind:
            "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK",


          workId:
            "work-test-001",


          objective:
            "Verify Council autonomous reasoning path",


          checkpoint:
            "MCK-COUNCIL-AUTONOMOUS-LOOP-001.1",


          assessment:
            "OBSERVED",


          severity:
            "INFO",


          decisionReady:
            true,


          evidenceAvailable:
            true,


          remembered:
            true,


          decisionContext:
            {

              checkpoint:
                "MCK-COUNCIL-AUTONOMOUS-LOOP-001.1",

              assessment:
                "OBSERVED",

              decisionReady:
                true,

            },


          workingMemoryEntry:
            {

              id:
                "memory-001",

              createdAt:
                new Date().toISOString(),

            },


          fileEvidenceContent:
            "Council evidence verified",


          summary:
            "Authoritative evidence available",


          lifecycle:
            {

              workId:
                "work-test-001",

              status:
                "COMPLETED",

              createdAt:
                new Date().toISOString(),

            },


          createdAt:
            new Date().toISOString(),

        };



        const spy =
          vi
            .spyOn(
              channel,
              "requestAutonomousEvidenceWork",
            )
            .mockResolvedValue({

              work:
                mockEvidenceWork,

              security:
                {

                  allowed:
                    true,

                },

            } as any);



        const loop =
          new CouncilAutonomousDecisionLoop();



        const result =
          await loop.run({

            workId:
              "work-test-001",


            objective:
              "Verify autonomous council decision",


            question:
              "Can Council establish decision from Bí Cảnh evidence?",


            checkpoint:
              "MCK-COUNCIL-AUTONOMOUS-LOOP-001.1",


            requester:
              "COUNCIL",


            securityContext:
              {

                identity:
                  "COUNCIL",

                capabilities:
                  [
                    "EVIDENCE_READ"
                  ]

              },


          });



        expect(
          spy
        )
        .toHaveBeenCalledTimes(1);



        expect(
          result.evidence.work.decisionReady
        )
        .toBe(true);



        expect(
          result.decision
        )
        .toBeDefined();



        expect(
          result.history
        )
        .toBeDefined();



        expect(
          result.history.decision
        )
        .toBe(
          "PROCEED"
        );



      },
    );


  },
);