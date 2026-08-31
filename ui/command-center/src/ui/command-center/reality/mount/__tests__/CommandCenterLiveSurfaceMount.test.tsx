import {
  describe,
  expect,
  it,
} from "vitest";

import {
  renderToStaticMarkup,
} from "react-dom/server";

import {
  CommandCenterLiveSurfaceMount,
} from "../CommandCenterLiveSurfaceMount";


describe(
  "CommandCenterLiveSurfaceMount",
  () => {

    it(
      "renders the Founder Continuity surface through the live Command Center tree",
      () => {

        const html =
          renderToStaticMarkup(
            <CommandCenterLiveSurfaceMount />
          );


        expect(
          html
        ).toContain(
          "Continuity"
        );


        expect(
          html
        ).toContain(
          "Founder"
        );

      }
    );

  }
);
