import { describe, expect, it } from "vitest";

import {
  bootCommunication,
} from "../bootCommunication";

import {
  queryBus,
} from "../../../communication";

import type {
  CouncilWorkResult,
} from "../../../council/work/CouncilWorkContract";

import {
  createTestSecurityContext,
} from "../../../security/context/__tests__/createTestSecurityContext";

import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../bicanh/evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";

import type {
  CouncilRealityInspectionProvider,
} from "../../../bicanh/consultation/reality/CouncilRealityInspectionProvider";


const testRealityInspectionProvider:
  CouncilRealityInspectionProvider =
{
  async inspect() {

    return {

      url:
        "http://localhost:3000/",

      capturedAt:
        new Date().toISOString(),

      valid:
        true,

      proof: {

        screenshotPresent:
          true,

        browserRealityReachable:
          true,

        viewportValid:
          true,

        pngSignatureValid:
          true,

        evidenceAccepted:
          true,

      },

      content: {

        visibleText:
          "Council Reality Ready",

        headings:
          [],

        counts: {

          headings:
            0,

          interactive:
            0,

          totalElements:
            0,

        },

      },

    };

  },
};



describe(
  "bootCommunication Council Work integration",
  () => {


    it(
      "exposes Council Work through the production QueryBus and reaches the Bí Cảnh evidence path",
      async () => {


        await bootCommunication(

          new NodeCouncilBicanhEvidenceFileProvider(),

          undefined,

          testRealityInspectionProvider,

        );



        const result =
          await queryBus.executeAsync<CouncilWorkResult>(
            {

              name:
                "GET_BICANH_COUNCIL_WORK",


              payload: {


                requester:
                  "COUNCIL-INTEGRATION-TEST",


                workId:
                  "MCK-BI-CANH-CONSULTATION-016.2",


                objective:
                  "Verify production Council Work execution path.",


                question:
                  "Can Council Work acquire and use authoritative Bí Cảnh evidence through the production communication boundary?",


                checkpoint:
                  "MCK-BI-CANH-CONSULTATION-016.2",


                securityContext:
                  createTestSecurityContext(),


              },

            },

          );



        expect(result)
          .toBeDefined();



        expect(result.kind)
          .toBe(
            "COUNCIL_WORK",
          );



        expect(result.workId)
          .toBe(
            "MCK-BI-CANH-CONSULTATION-016.2",
          );



        expect(result.iterations.length)
          .toBeGreaterThanOrEqual(1);



        expect(result.finalResponse.kind)
          .toBe(
            "COUNCIL_DAILY_WORK",
          );



        expect(
          result.finalResponse.evidenceContent,
        )
          .not
          .toBeNull();



        expect(
          result.finalResponse.evidenceSnapshot,
        )
          .not
          .toBeNull();



        expect(
          result.finalResponse.fileEvidenceContent,
        )
          .toContain(
            "COUNCIL_CUSTOM_RESOURCE_SENTINEL_001",
          );



        expect(
          result.iterations[0].response.kind,
        )
          .toBe(
            "COUNCIL_DAILY_WORK",
          );



        expect(
          result.iterations[0].response.reality,
        )
          .toBeDefined();



        console.log(
          "=== COUNCIL WORK ITERATIONS ===",
          JSON.stringify(
            result.iterations,
            null,
            2,
          ),
        );



        expect(
          result.iterations[0].continuation,
        )
          .not
          .toBeNull();



        expect(
          result.iterations[0].continuation?.action,
        )
          .toBe(
            "INSPECT-REALITY",
          );



        expect(result.status)
          .toBe(
            "COMPLETED",
          );


      },

    );


  },

);