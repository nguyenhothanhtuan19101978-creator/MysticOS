import { describe, expect, it } from "vitest";

import {
  createFounderCommandModel,
  founderContinuityRuntime,
} from "../FounderCommandComposition";


describe(
  "FounderCommand continuity composition",
  () => {

    it(
      "projects live continuity runtime state into FounderCommandModel",
      () => {

        const initialModel =
          createFounderCommandModel();

        expect(
          initialModel.continuitySignal
        ).toBe("INITIAL");


        founderContinuityRuntime.dispatch({
          type: "DECISION_RECORDED",
          value: "Founder decision",
        });

        founderContinuityRuntime.dispatch({
          type: "ACTION_RECORDED",
          value: "Founder action",
        });

        founderContinuityRuntime.dispatch({
          type: "EXECUTION_COMPLETED",
          value: "Founder execution",
        });

        founderContinuityRuntime.dispatch({
          type: "FEEDBACK_RECEIVED",
          value: "Founder feedback",
        });

        founderContinuityRuntime.dispatch({
          type: "ADAPTATION_CREATED",
          value: "Founder adaptation",
        });


        const projectedModel =
          createFounderCommandModel();


        expect(
          projectedModel.continuitySignal
        ).toBe("EVOLVING");

        expect(
          projectedModel.founderId
        ).toBe("founder");

      }
    );

  }
);
