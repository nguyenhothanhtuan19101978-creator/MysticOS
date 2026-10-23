import { describe, expect, it } from "vitest";

import {
  CouncilDecisionDemandProducer,
} from "../CouncilDecisionDemandProducer";

import type {
  CouncilDecisionDemand,
} from "../CouncilDecisionDemandContract";

describe(
  "CouncilDecisionDemandProducer",
  () => {
    it(
      "produces only from explicit governance demand input",
      () => {
        const published:
          CouncilDecisionDemand[] = [];

        const producer =
          new CouncilDecisionDemandProducer({
            publish(demand) {
              published.push(demand);
            },
          });

        const demand =
          producer.produce({
            demandId:
              "council-demand-001",
            requester:
              "RuntimeGovernance",
            question:
              "Should Council authorize this governance action?",
            reason:
              "Explicit governance review is required.",
          });

        expect(demand).toEqual({
          demandId:
            "council-demand-001",
          requester:
            "RuntimeGovernance",
          question:
            "Should Council authorize this governance action?",
          reason:
            "Explicit governance review is required.",
        });

        expect(published).toHaveLength(1);
        expect(published[0]).toEqual(demand);
      },
    );

    it(
      "does not derive demand from readiness",
      () => {
        const published:
          CouncilDecisionDemand[] = [];

        const producer =
          new CouncilDecisionDemandProducer({
            publish(demand) {
              published.push(demand);
            },
          });

        expect(() =>
          producer.produce({
            demandId:
              "council-demand-ready-only",
            requester:
              "RuntimeGovernance",
            question:
              "",
            reason:
              "",
          }),
        ).toThrow();

        expect(published).toHaveLength(0);
      },
    );
  },
);