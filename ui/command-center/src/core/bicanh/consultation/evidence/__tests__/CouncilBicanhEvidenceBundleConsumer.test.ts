import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";
import {
  describe,
  expect,
  it,
} from "vitest";

import {
  queryBus,
} from "../../../../communication";

import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

import {
  CouncilBicanhEvidenceBundleConsumer,
} from "../CouncilBicanhEvidenceBundleConsumer";

import type {
  CouncilBicanhEvidenceBundle,
} from "../../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

import {
  founderIdentityBootstrap,
} from "../../../../security/identity/FounderIdentityBootstrap";

import {
  createSecurityContext,
} from "../../../../security/context/SecurityContext";

import {
  founderAuthenticationActivation,
} from "../../../../security/authentication/FounderAuthenticationActivation";

import {
  securityContextManager,
} from "../../../../security/context/SecurityContextManager";

describe(
  "MCK-BI-CANH-CONSULTATION â€” Council Evidence Bundle Consumer",
  () => {

    it(
      "Council can receive and consume an Evidence Bundle directly from BÃ­ Cáº£nh",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);

        const identity =
          founderIdentityBootstrap.bootstrap();

        const context =
          createSecurityContext(
            identity,
          );

        const activation =
          founderAuthenticationActivation.activateFromAuthentication(
            context,
            {
              authenticated: true,
              provider: "SECONDARY",
              identityId: identity.id,
              authenticatedAt: Date.now(),
              reason: "Test Founder authentication",
            },
          );

        expect(
          activation.success,
        ).toBe(true);

        securityContextManager.setContext(
          activation.context,
        );

        document.body.innerHTML = `
  <main>
    <h1>MysticOS</h1>
    <p>Council Live Evidence</p>
    <button type="button">Consultation</button>
  </main>
`;

        const bundle =
          await queryBus.executeAsync<CouncilBicanhEvidenceBundle>({
            name:
              "GET_EVIDENCE_BUNDLE",

            payload: {
              requester:
                "COUNCIL",

              checkpoint:
                "MCK-BI-CANH-CONSULTATION-EVIDENCE-BUNDLE",

              resource:
                "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

              securityContext:
                activation.context,
            },
          });

        expect(
          bundle,
        )
          .toBeDefined();

        expect(
          bundle,
        )
          .not
          .toBeNull();

        if (!bundle) {
          throw new Error(
            "Council did not receive Evidence Bundle from BÃ­ Cáº£nh",
          );
        }

        expect(
          bundle.content,
        )
          .toBeDefined();

        expect(
          bundle.runtime,
        )
          .toBeDefined();

        expect(
          bundle.fileEvidence,
        )
          .toBeDefined();

        expect(
          bundle.manifest,
        )
          .toBeDefined();

        const consumer =
          new CouncilBicanhEvidenceBundleConsumer();

        const result =
          consumer.consume(
            bundle,
          );

        expect(
          result,
        )
          .toBeDefined();

        expect(
          result.kind,
        ).toBe(
          "COUNCIL_BICANH_EVIDENCE_BUNDLE_REVIEW",
        );

        expect(
          result.accepted,
        ).toBe(
          true,
        );

      },
    );

  },
);

