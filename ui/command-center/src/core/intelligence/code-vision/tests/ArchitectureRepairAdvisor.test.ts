import {
  describe,
  expect,
  it
} from "vitest";


import {
  ArchitectureRepairAdvisor
} from "../repair/ArchitectureRepairAdvisor";



describe(
  "MCK-EYE-INTELLIGENCE-003.5 Architecture Repair Advisor",
  () => {


    it(
      "creates repair recommendation from architecture issue",
      () => {


        const advisor =
          new ArchitectureRepairAdvisor();



        const result =
          advisor.analyze(
            [
              {
                type:
                  "DIRECT_RUNTIME_IMPORT",

                file:
                  "TempleShell.tsx",

                symbol:
                  "MysticReality3DRenderer",

                description:
                  "Temple layer directly accesses runtime renderer"
              }
            ]
          );



        expect(
          result.length
        )
        .toBe(1);



        expect(
          result[0].confidence.level
        )
        .toBe(
          "HIGH"
        );


        expect(
          result[0].approved
        )
        .toBe(false);


      }
    );


  }
);