import { describe, expect, it } from "vitest";

import { queryBus } from "../../../../communication";

import { bootCommunication } from "../../../../kernel/boot/bootCommunication";

import { CouncilBicanhEvidenceBundleConsumer } from "../CouncilBicanhEvidenceBundleConsumer";

import type {
  CouncilBicanhEvidenceBundle,
} from "../../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

describe(
  "MCK-BI-CANH-CONSULTATION — Council Evidence Bundle Consumer",
  () => {
    it(
      "Council can receive and consume an Evidence Bundle directly from Bí Cảnh",
      async () => {
        await bootCommunication();

        const bundle =
          queryBus.execute<CouncilBicanhEvidenceBundle>({
            name: "GET_EVIDENCE_BUNDLE",
            payload: {
              requester: "COUNCIL",
              checkpoint:
                "MCK-BI-CANH-CONSULTATION-EVIDENCE-BUNDLE",
            },
          });

        expect(bundle).toBeDefined();
        expect(bundle).not.toBeNull();

        if (!bundle) {
          throw new Error(
            "Council did not receive Evidence Bundle from Bí Cảnh",
          );
        }

        const consumer =
          new CouncilBicanhEvidenceBundleConsumer();

        const result =
          consumer.consume(bundle);

        expect(result).toBeDefined();

        expect(result.kind).toBe(
          "EVIDENCE_COUNCIL_REVIEW",
        );

        expect(result.accepted).toBe(true);
      },
    );
  },
);