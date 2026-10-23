import { describe, expect, it } from "vitest";

import { CouncilDecisionMemoryStore } from "../../../bicanh/consultation/memory/CouncilDecisionMemoryStore";

import { FounderCouncilAwarenessProjection } from "../FounderCouncilAwarenessProjection";


describe(
  "FounderCouncilAwarenessProjection",
  () => {

    it(
      "projects council decision memory into founder awareness context",
      () => {

        const memory =
          new CouncilDecisionMemoryStore();


        memory.save({

          id:
            "decision-001",

          memberId:
            "founder",

          question:
            "Should system evolve?",

          answer:
            "Proceed with governed evolution",

          evidence:
            [
              "runtime-evidence",
            ],

          status:
            "ACCEPTED",

          createdAt:
            new Date().toISOString(),

        });


        const projection =
          new FounderCouncilAwarenessProjection();


        const awareness =
          projection.project(
            memory.all(),
          );


        expect(
          awareness.authority,
        )
        .toBe(
          "FOUNDER",
        );


        expect(
          awareness.observations.length,
        )
        .toBe(
          1,
        );


        expect(
          awareness.observations[0].summary,
        )
        .toContain(
          "Should system evolve?",
        );


        expect(
          awareness.observations[0].domain,
        )
        .toBe(
          "SYSTEM_STATE",
        );

      },
    );

  },
);