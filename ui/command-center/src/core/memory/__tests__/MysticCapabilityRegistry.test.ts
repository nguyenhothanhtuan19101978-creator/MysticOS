import {
  describe,
  expect,
  it,
} from "vitest";

import {
  DefaultMysticCapabilityRegistry,
} from "../MysticCapabilityRegistry";


describe(
  "Mystic Capability Registry",
  () => {

    it(
      "registers and lists MysticOS capabilities",
      () => {

        const registry =
          new DefaultMysticCapabilityRegistry();


        registry.register({

          id:
            "bicanh-evidence",

          name:
            "Bí Cảnh Evidence Capture",

          domain:
            "BICANH",

          description:
            "Evidence observation capability.",

          status:
            "ONLINE",

          syntax:
            "bicanh evidence",

          executionPath:
            "src/core/bicanh",

          registeredAt:
            new Date().toISOString(),

        });


        const capabilities =
          registry.list();


        expect(
          capabilities.length,
        )
        .toBe(1);


        expect(
          capabilities[0].id,
        )
        .toBe(
          "bicanh-evidence",
        );


        expect(
          capabilities[0].syntax,
        )
        .toBe(
          "bicanh evidence",
        );


        expect(
          capabilities[0].executionPath,
        )
        .toBe(
          "src/core/bicanh",
        );

      },
    );

  },
);