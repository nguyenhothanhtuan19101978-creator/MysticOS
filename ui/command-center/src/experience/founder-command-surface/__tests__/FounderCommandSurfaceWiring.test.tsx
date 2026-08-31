import {
  describe,
  expect,
  it,
} from "vitest";

import {
  renderToStaticMarkup,
} from "react-dom/server";

import {
  FounderCommandSurface,
} from "../FounderCommandSurface";


describe(
  "FounderCommand surface wiring",
  () => {

    it(
      "renders continuity signal from FounderCommandModel into the live surface",
      () => {

        const html =
          renderToStaticMarkup(

            <FounderCommandSurface
              model={{
                founderId:
                  "founder",

                mission:
                  "Build MysticOS",

                activeFocus:
                  "Founder Continuity",

                assets:
                  [],

                currentDecision:
                  "Continue continuity wiring",

                continuitySignal:
                  "EVOLVING",
              }}
            />

          );


        expect(
          html
        ).toContain(
          "<h2>Continuity</h2>"
        );


        expect(
          html
        ).toContain(
          ">EVOLVING</p>"
        );

      }
    );

  }
);
