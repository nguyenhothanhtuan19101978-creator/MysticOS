import {
  describe,
  expect,
  it,
} from "vitest";


import {
  FounderCouncilDecisionAuthorityResolver,
} from "../FounderCouncilDecisionAuthority";



describe(
  "Founder Council Decision Authority",
  () => {


    it(
      "resolves council context into founder authority",
      () => {


        const resolver =
          new FounderCouncilDecisionAuthorityResolver();


        const authority =
          resolver.resolve({

            question:
              "architecture",

            decision:
              "approved",

            source:
              "COUNCIL",

            timestamp:
              Date.now(),

          });


        expect(authority.authority)
          .toBe("COUNCIL");


        expect(authority.provenance)
          .toBe("FOUNDER_COUNCIL");


        expect(authority.decision)
          .toBe("approved");


      },
    );


  },
);