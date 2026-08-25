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


      },
    );

  },
);