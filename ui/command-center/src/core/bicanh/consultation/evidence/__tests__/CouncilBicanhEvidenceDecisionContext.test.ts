import {
  describe,
  expect,
  it,
} from "vitest";


import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";


import {
  queryBus,
} from "../../../../communication";


import {
  CouncilBicanhEvidenceDecisionContextInvocation,
} from "../CouncilBicanhEvidenceDecisionContextInvocation";


describe(
  "MCK-BI-CANH-CONSULTATION-014.3 — Council Evidence Decision Context",
  () => {

    it(
      "creates decision context from Bí Cảnh Evidence",
      async () => {

        await bootCommunication();


        const invocation =
          new CouncilBicanhEvidenceDecisionContextInvocation();


        const context =
  await invocation.invoke({

            requester:
              "COUNCIL",

            checkpoint:
              "MCK-BI-CANH-CONSULTATION-014.3",

            question:
              "Dashboard hiện tại có trạng thái gì?",

          });


        expect(
          context,
        )
          .toBeDefined();


        expect(
          context.kind,
        )
          .toBe(
            "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",
          );


        expect(
          context.checkpoint,
        )
          .toBe(
            "MCK-BI-CANH-CONSULTATION-014.3",
          );


        expect(
          context.question,
        )
          .toBe(
            "Dashboard hiện tại có trạng thái gì?",
          );


        expect(
          context.assessment,
        )
          .toBeDefined();


        expect(
          context.severity,
        )
          .toBeDefined();


        expect(
          context.decisionReady,
        )
          .toBe(
            context.assessment === "OBSERVED",
          );


        expect(
          context.dashboardSnapshot,
        )
          .toBeDefined();


        expect(
          context.dashboardSnapshot.source,
        )
          .toBeDefined();


        expect(
          context.dashboardSnapshot.source.url,
        )
          .toBeDefined();


        expect(
          context.dashboardSnapshot.headings,
        )
          .toBeDefined();


        expect(
          context.dashboardSnapshot.elements,
        )
          .toBeDefined();


        expect(
          context.dashboardSnapshot.visibleText,
        )
          .toBeDefined();


        expect(
          context.dashboardSnapshot.counts,
        )
          .toBeDefined();


        expect(
          context.dashboardSnapshot.counts.headings,
        )
          .toBe(
            context.dashboardSnapshot.headings.length,
          );


        expect(
          context.dashboardSnapshot.counts.totalElements,
        )
          .toBe(
            context.dashboardSnapshot.elements.length,
          );


        expect(
          queryBus.listQueries(),
        )
          .toContain(
            "GET_DASHBOARD_SNAPSHOT",
          );


        console.log(
          "=== COUNCIL EVIDENCE DECISION CONTEXT ===",
        );


        console.log(
          JSON.stringify(
            context,
            null,
            2,
          ),
        );

      },
    );

  },
);