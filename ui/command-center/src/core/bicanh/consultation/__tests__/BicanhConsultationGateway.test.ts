import {
  describe,
  expect,
  it,
} from "vitest";

import {
  BicanhConsultationGateway,
} from "../BicanhConsultationGateway";

import {
  bootCommunication,
} from "../../../kernel/boot/bootCommunication";

import {
  createTestSecurityContext,
} from "../../../security/context/__tests__/createTestSecurityContext";

import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";

describe(
  "Bicanh Consultation Channel",
  () => {
    it(
      "answers member HOW question through live evidence bundle",
      async () => {
        await bootCommunication(
          new NodeCouncilBicanhEvidenceFileProvider(),
          undefined,
          undefined,
          undefined,
          null,
        );

        document.body.innerHTML = `
          <main>
            <h1>MysticOS</h1>
            <p>Council Gateway Evidence</p>
          </main>
        `;

        const gateway =
          new BicanhConsultationGateway();

        const response =
          await gateway.consult({
            requester:
              "COUNCIL_MEMBER",

            question:
              "Làm thế nào lấy Evidence?",

            kind:
              "HOW",

            resource:
              "evidence/MCK-BI-CANH-CONSULTATION-RESOURCE-001.txt",

            securityContext:
              createTestSecurityContext(),
          });

        expect(
          response.source,
        ).toBe(
          "BICANH",
        );

        expect(
          response.references,
        ).toContain(
          "GET_EVIDENCE_BUNDLE",
        );

        expect(
          response.answer,
        ).toContain(
          "LIVE EVIDENCE BUNDLE",
        );

        expect(
          response.answer,
        ).toContain(
          "Evidence Sources:",
        );

        expect(
          response.answer,
        ).toContain(
          "File Evidence:",
        );
      },
    );
  },
);
