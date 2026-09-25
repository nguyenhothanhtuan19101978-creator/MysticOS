import {
  CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation,
} from "./CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation";


import {
  CouncilDecisionContextWorkingMemoryRuntime,
} from "../memory/CouncilDecisionContextWorkingMemoryRuntime";


import {
  CouncilAutonomousEvidenceAcquisition,
} from "./CouncilAutonomousEvidenceAcquisition";

import type {
  CouncilBicanhCodeEvidenceProvider,
} from "../../evidence/retrieval/CouncilBicanhCodeEvidenceProvider";


import {
  councilEvidenceAuthorityEvaluator,
} from "./CouncilEvidenceAuthorityEvaluator";


import type {
  CouncilBicanhAutonomousEvidenceWorkRequest,
  CouncilBicanhAutonomousEvidenceWorkResponse,
} from "./CouncilBicanhAutonomousEvidenceWorkContract";


import type {
  CouncilBicanhAutonomousEvidenceWorkLifecycle,
} from "./CouncilBicanhAutonomousEvidenceWorkLifecycleContract";


export class CouncilBicanhAutonomousEvidenceWorkInvocation {


  private readonly workingMemory:
    CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation;


  private readonly acquisition:
  CouncilAutonomousEvidenceAcquisition;


  constructor(
  workingMemory?:
    CouncilDecisionContextWorkingMemoryRuntime,

  codeEvidenceProvider?:
    CouncilBicanhCodeEvidenceProvider,
) {

  this.workingMemory =
    new CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation(
      workingMemory,
    );

  this.acquisition =
    new CouncilAutonomousEvidenceAcquisition(
      codeEvidenceProvider,
    );

}


  async invoke(
    request:
      CouncilBicanhAutonomousEvidenceWorkRequest,
  ):
    Promise<CouncilBicanhAutonomousEvidenceWorkResponse> {


    const createdAt =
      new Date().toISOString();


    let lifecycle:
      CouncilBicanhAutonomousEvidenceWorkLifecycle = {

      workId:
        request.workId,

      objective:
        request.objective,

      status:
        "CREATED",

      createdAt,

    };


    lifecycle = {

      ...lifecycle,

      status:
        "RUNNING",

      startedAt:
        new Date().toISOString(),

    };


    try {

      /*
       * =======================================================
       * STEP 1 — CANONICAL EVIDENCE ACQUISITION
       * =======================================================
       */

      const acquisition =
  await this.acquisition.acquire({
    requester:
      request.requester,

    workId:
      request.workId,

    objective:
      request.objective,

    question:
      request.question,

    checkpoint:
      request.checkpoint,

    resource:
      request.resource,
    securityContext:
      request.securityContext,
  });


      /*
       * =======================================================
       * STEP 2 — AUTHORITY EVALUATION
       * =======================================================
       *
       * Authority is evaluated against the ACTUAL bundle
       * returned by the canonical acquisition layer.
       *
       * No inference from "acquired".
       * No inference from decisionReady.
       * No second retrieval.
       * =======================================================
       */

      const authority =
        councilEvidenceAuthorityEvaluator.evaluate(
          acquisition.bundle,
        );


      /*
       * =======================================================
       * STEP 3 — REQUIRE AUTHORITATIVE EVIDENCE
       * =======================================================
       */
console.error(
  "=== AUTONOMOUS EVIDENCE AUTHORITY GATE ===",
  JSON.stringify(
    {
      bundleIsNull:
        acquisition.bundle === null,

      acquisitionAvailable:
        acquisition.available,

      authorityAuthoritative:
        authority.authoritative,

      authority,

      bundle:
        acquisition.bundle,
    },
    null,
    2,
  ),
);
      if (
        acquisition.bundle === null
        ||
        acquisition.available !== true
        ||
        !authority.authoritative
      ) {

        throw new Error(
          "Council autonomous evidence work requires authoritative evidence bundle",
        );

      }


      /*
       * =======================================================
       * STEP 4 — CANONICAL EVIDENCE CONTENT
       * =======================================================
       */

      const evidenceContent =
        acquisition.bundle.content;


      /*
       * =======================================================
       * STEP 5 — DECISION CONTEXT
       * =======================================================
       *
       * The already-acquired bundle is passed downstream.
       *
       * Decision Context MUST NOT acquire evidence again.
       * =======================================================
       */

      const result =
        await this.workingMemory.invoke({

          requester:
            request.requester,

          workId:
            request.workId,

          objective:
            request.objective,

          checkpoint:
            request.checkpoint,

          question:
            request.question,

          evidenceBundle:
            acquisition.bundle,

          realityInspection:
            request.realityInspection ?? null,

          securityContext:
            request.securityContext,
        });


      const context =
  result.entry.context;

const evidenceAvailable =
  acquisition.available === true &&
  authority.authoritative === true;

      /*
       * =======================================================
       * STEP 6 — COMPLETE LIFECYCLE
       * =======================================================
       */

      lifecycle = {

        ...lifecycle,

        status:
          "COMPLETED",

        completedAt:
          new Date().toISOString(),

      };


      /*
       * =======================================================
       * STEP 7 — RESPONSE
       * =======================================================
       */

      return {

        kind:
          "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK",

        workId:
          request.workId,

        objective:
          request.objective,

        checkpoint:
          context.checkpoint,

        assessment:
          context.assessment,

        severity:
          context.severity,

        decisionReady:
          context.decisionReady,

        evidenceAvailable,

        authority,

        evidenceContent,

        fileEvidenceContent:
          context.fileEvidenceContent,

        remembered:
          result.remembered,

        decisionContext:
          context,

        workingMemoryEntry:
          result.entry,

        summary:
          "Council autonomously acquired authoritative Bí Cảnh evidence, established decision context, and remembered the resulting state.",

        lifecycle,

        createdAt,

      };

    } catch (error) {

      /*
       * =======================================================
       * FAILED LIFECYCLE
       * =======================================================
       */

      lifecycle = {

        ...lifecycle,

        status:
          "FAILED",

        failureReason:
          error instanceof Error
            ? error.message
            : String(error),

        completedAt:
          new Date().toISOString(),

      };


      throw error;

    }

  }

}





