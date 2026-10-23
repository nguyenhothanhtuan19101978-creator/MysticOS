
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
  createSecurityContext,
} from "../../../../security/context/SecurityContext";

import {
  COUNCIL_EVIDENCE_REQUEST_QUERY,
} from "../../channel/CouncilConsultationChannelContract";

import type {
  CouncilEvidenceRequestChannelResponse,
} from "../../channel/CouncilConsultationChannelContract";

import { NodeCouncilBicanhEvidenceFileProvider } from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";

describe(
  "MCK-BI-CANH-CONSULTATION-015 � Council Evidence Request / Response Channel",
  () => {

    it(
      "Council requests evidence from B� C?nh and receives an Evidence Response",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);


        /*
         * --------------------------------------------------------
         * TEST SECURITY CONTEXT
         *
         * Council must cross the real Security Enforcement
         * boundary before requesting evidence from B� C?nh.
         *
         * The production security chain must NOT be bypassed.
         * --------------------------------------------------------
         */

        const securityContext =
          createSecurityContext({

            id:
              "council",

            type:
              "COUNCIL",

            name:
              "Council",

            source:
              "test",

            verified:
              true,

            createdAt:
              Date.now(),

          });


        securityContext.authentication.status =
          "AUTHENTICATED";


        securityContext.authentication.provider =
          "TEST";


        securityContext.authentication.authenticatedAt =
          Date.now();


        securityContext.session.status =
          "ACTIVE";


        securityContext.session.sessionId =
          "council-session-test";


        securityContext.session.createdAt =
          Date.now();


        securityContext.session.lastActiveAt =
          Date.now();


        securityContext.authorization.capabilities =
          [
            "EVIDENCE_READ",
          ];


        securityContext.status =
          "VALID";


        /*
         * --------------------------------------------------------
         * TEST UI SURFACE
         * --------------------------------------------------------
         */

        document.body.innerHTML = `
          <main>
            <h1>MysticOS</h1>
            <p>Council Evidence Request / Response</p>
            <button type="button">Consultation</button>
          </main>
        `;


        /*
         * --------------------------------------------------------
         * COUNCIL ? B� C?NH
         *
         * Council requests evidence through the official
         * Council ? B� C?nh Consultation Channel.
         *
         * Council does NOT directly retrieve:
         *
         *   GET_CONTENT
         *   GET_RUNTIME
         *   GET_FILE_EVIDENCE
         *
         * B� C?nh remains the evidence substrate.
         * --------------------------------------------------------
         */

        const response =
          await queryBus.executeAsync<CouncilEvidenceRequestChannelResponse>({
            name:
              COUNCIL_EVIDENCE_REQUEST_QUERY,

           payload: {
  requester:
    "COUNCIL",

  workId:
    "COUNCIL-EVIDENCE-REQUEST-015",

  objective:
    "Verify the current production reality evidence.",

  question:
    "What evidence is currently available from the production reality source?",

  checkpoint:
    "MCK-BI-CANH-CONSULTATION-015",

  resource:
    "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

          securityContext: securityContext,
          },
        });

        /*
         * --------------------------------------------------------
         * RESPONSE EXISTS
         * --------------------------------------------------------
         */

        expect(
          response,
        )
          .toBeDefined();


        expect(
          response,
        )
          .not
          .toBeNull();


        /*
         * --------------------------------------------------------
         * RESPONSE CONTRACT
         * --------------------------------------------------------
         */

        expect(
          response?.kind,
        )
          .toBe(
            "COUNCIL_EVIDENCE_RESPONSE",
          );


        expect(
          response?.request.requester,
        )
          .toBe(
            "COUNCIL",
          );


        expect(
          response?.request.checkpoint,
        )
          .toBe(
            "MCK-BI-CANH-CONSULTATION-015",
          );


        /*
         * --------------------------------------------------------
         * SECURITY
         * --------------------------------------------------------
         *
         * The request must pass the real security boundary.
         * --------------------------------------------------------
         */

        expect(
          response?.security,
        )
          .toBeDefined();


        expect(
          response?.security.allowed,
        )
          .toBe(
            true,
          );


        /*
         * --------------------------------------------------------
         * EVIDENCE RESPONSE
         * --------------------------------------------------------
         */

        expect(
          response?.accepted,
        )
          .toBe(
            true,
          );


        expect(
          response?.available,
        )
          .toBe(
            true,
          );


        /*
         * --------------------------------------------------------
         * B� C?NH ? COUNCIL
         *
         * The evidence bundle must actually cross the
         * Request / Response boundary.
         * --------------------------------------------------------
         */

        expect(
          response?.bundle,
        )
          .not
          .toBeNull();


        expect(
          response?.bundle?.kind,
        )
          .toBe(
            "COUNCIL_BICANH_EVIDENCE_BUNDLE",
          );


        /*
         * --------------------------------------------------------
         * EVIDENCE SOURCES
         * --------------------------------------------------------
         */

        expect(
          response?.bundle?.content,
        )
          .toBeDefined();


        expect(
          response?.bundle?.runtime,
        )
          .toBeDefined();


        expect(
          response?.bundle?.fileEvidence,
        )
          .toBeDefined();


        /*
         * --------------------------------------------------------
         * MANIFEST
         * --------------------------------------------------------
         */

        expect(
          response?.bundle?.manifest,
        )
          .toBeDefined();


        expect(
          response?.bundle?.manifest.complete,
        )
          .toBe(
            true,
          );


        expect(
          response?.bundle?.manifest.sources,
        )
          .toEqual([
            "BICANH_CONTENT",
            "BICANH_RUNTIME",
            "BICANH_FILE_EVIDENCE",
          ]);


        expect(
          response?.bundle?.manifest.capabilities,
        )
          .toEqual([
            "GET_CONTENT",
            "GET_RUNTIME",
            "GET_FILE_EVIDENCE",
          ]);


        /*
         * --------------------------------------------------------
         * FILE EVIDENCE MUST BE REAL
         * --------------------------------------------------------
         */

        expect(
          response?.bundle?.fileEvidence.available,
        )
          .toBe(
            true,
          );


        expect(
          response?.bundle?.fileEvidence.evidence,
        )
          .not
          .toBeNull();


        expect(
          response?.bundle?.fileEvidence.evidence?.kind,
        )
          .toBe(
            "FILE_CONTENT",
          );


        expect(
          response?.bundle?.fileEvidence.evidence?.content,
        )
          .toContain(
            "COUNCIL_EVIDENCE_SENTINEL_001",
          );

      },
    );

  },
);


