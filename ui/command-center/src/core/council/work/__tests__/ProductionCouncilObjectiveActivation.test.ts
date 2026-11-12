import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

const { direct } = vi.hoisted(() => ({
  direct: vi.fn(),
}));

vi.mock(
  "../../../runtime/RuntimeAutonomousCivilizationDirector",
  () => ({
    runtimeAutonomousCivilizationDirector: {
      direct,
    },
  }),
);

import {
  ProductionCouncilObjectiveActivation,
} from "../ProductionCouncilObjectiveActivation";

describe(
  "ProductionCouncilObjectiveActivation",
  () => {
    let activation: ProductionCouncilObjectiveActivation;

    beforeEach(() => {
      direct.mockClear();
      activation =
        new ProductionCouncilObjectiveActivation();
    });

    it(
      "directs the production Council objective once",
      () => {
        activation.start();

        expect(direct).toHaveBeenCalledTimes(1);
        expect(direct).toHaveBeenCalledWith(
          "Autonomously inspect current Council runtime",
        );
      },
    );

    it(
      "does not direct the same production Council objective twice",
      () => {
        activation.start();
        activation.start();

        expect(direct).toHaveBeenCalledTimes(1);
      },
    );

    it(
      "can be reset and activated again",
      () => {
        activation.start();
        activation.reset();
        activation.start();

        expect(direct).toHaveBeenCalledTimes(2);
      },
    );

    it(
      "remains retryable when directing throws",
      () => {
        direct.mockImplementationOnce(() => {
          throw new Error("director unavailable");
        });

        expect(() => activation.start()).toThrow("director unavailable");

        activation.start();

        expect(direct).toHaveBeenCalledTimes(2);
      },
    );
  },
);
