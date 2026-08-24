import { describe, expect, it } from "vitest";

import { queryBus } from "../../../../communication";

import {
  CouncilConsultationChannelRuntime,
} from "../CouncilConsultationChannelRuntime";

import {
  COUNCIL_BICANH_CONSULTATION_QUERY,
} from "../CouncilConsultationChannelContract";

describe(
  "Council Consultation Channel Runtime",
  () => {
    it(
      "registers the live council consultation channel",
      () => {
        const runtime =
          new CouncilConsultationChannelRuntime();

        runtime.start();

        expect(
          runtime.isStarted(),
        ).toBe(true);

        expect(
          queryBus
            .listQueries()
            .includes(
              COUNCIL_BICANH_CONSULTATION_QUERY,
            ),
        ).toBe(true);
      },
    );

    it(
      "does not require a second registration",
      () => {
        const runtime =
          new CouncilConsultationChannelRuntime();

        const first =
          runtime.start();

        const second =
          runtime.start();

        expect(first).toBe(second);

        expect(
          runtime.isStarted(),
        ).toBe(true);
      },
    );
  },
);