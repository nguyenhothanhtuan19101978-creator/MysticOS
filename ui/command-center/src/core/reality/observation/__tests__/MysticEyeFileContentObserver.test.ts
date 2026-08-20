/**
 * MCK-TEMPLE-EYE-002-B
 *
 * Mystic Eye File Content Observer Test
 *
 * Verify:
 * - file observation creation
 * - extension detection
 * - content preservation
 */


import {
  describe,
  expect,
  it,
} from "vitest";


import {
  MysticEyeFileContentObserver,
} from "../MysticEyeFileContentObserver";



describe(
  "MysticEyeFileContentObserver",
  () => {


    it(
      "should create file observation",
      () => {


        const observer =
          new MysticEyeFileContentObserver();



        const result =
          observer.observe(
            "src/test/example.ts",
            "const value = 1;",
          );



        expect(
          result.path,
        )
        .toBe(
          "src/test/example.ts",
        );



        expect(
          result.extension,
        )
        .toBe(
          "ts",
        );



        expect(
          result.content,
        )
        .toBe(
          "const value = 1;",
        );



        expect(
          result.size,
        )
        .toBeGreaterThan(
          0,
        );



        expect(
          result.observedAt,
        )
        .toBeTypeOf(
          "number",
        );


      },
    );



    it(
      "should handle file without extension",
      () => {


        const observer =
          new MysticEyeFileContentObserver();



        const result =
          observer.observe(
            "README",
            "hello",
          );



        expect(
          result.extension,
        )
        .toBe(
          "",
        );


      },
    );


  },
);