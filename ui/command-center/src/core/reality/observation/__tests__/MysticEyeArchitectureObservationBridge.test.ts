/**
 * MCK-TEMPLE-EYE-002-C
 *
 * Architecture Observation Regression
 */


import {
  describe,
  expect,
  it,
} from "vitest";


import {
  MysticEyeArchitectureObservationBridge,
} from "../MysticEyeArchitectureObservationBridge";



describe(
  "MysticEyeArchitectureObservationBridge",
  () => {


    it(
      "should create architecture observation",
      () => {


        const bridge =
          new MysticEyeArchitectureObservationBridge();



        const result =
          bridge.observe(
            "Example.ts",
            [
              "ExampleClass",
            ],
            [
              "react",
            ],
            [
              "Example",
            ],
          );



        expect(
          result.filePath,
        )
        .toBe(
          "Example.ts",
        );



        expect(
          result.symbols.length,
        )
        .toBe(
          1,
        );



        expect(
          result.observedAt,
        )
        .toBeTypeOf(
          "number",
        );


      },
    );


  },
);