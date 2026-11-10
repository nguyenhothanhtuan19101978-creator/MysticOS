import { CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation } from "./CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation";

import { CouncilDecisionContextWorkingMemoryRuntime } from "../memory/CouncilDecisionContextWorkingMemoryRuntime";

import { CouncilAutonomousEvidenceAcquisition } from "./CouncilAutonomousEvidenceAcquisition";

import type { CouncilBicanhCodeEvidenceProvider } from "../../evidence/retrieval/CouncilBicanhCodeEvidenceProvider";

import { councilEvidenceAuthorityEvaluator } from "./CouncilEvidenceAuthorityEvaluator";

import type {
  CouncilBicanhAutonomousEvidenceWorkRequest,
  CouncilBicanhAutonomousEvidenceWorkResponse,
} from "./CouncilBicanhAutonomousEvidenceWorkContract";

import type { CouncilBicanhAutonomousEvidenceWorkLifecycle } from "./CouncilBicanhAutonomousEvidenceWorkLifecycleContract";

import { CouncilWorkingMemoryRuntime } from "../memory/CouncilWorkingMemoryRuntime";

import { BrowserCouncilBicanhCodeEvidenceProvider } from "../../evidence/retrieval/BrowserCouncilBicanhCodeEvidenceProvider";

import type { CouncilBicanhRealityProofVerificationProvider } from "../../evidence/verification/CouncilBicanhRealityProofVerificationProvider";

export class CouncilBicanhAutonomousEvidenceWorkInvocation {
  private readonly workingMemory: CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation;

  private readonly evidenceMemory: CouncilWorkingMemoryRuntime;

  private readonly acquisition: CouncilAutonomousEvidenceAcquisition;

  constructor(
    workingMemory?: CouncilDecisionContextWorkingMemoryRuntime,

    codeEvidenceProvider?: CouncilBicanhCodeEvidenceProvider,

    evidenceMemory?: CouncilWorkingMemoryRuntime,

    realityProofVerificationProvider?: CouncilBicanhRealityProofVerificationProvider,
  ) {
    const decisionMemory =
      workingMemory ?? new CouncilDecisionContextWorkingMemoryRuntime();

    const provider =
      codeEvidenceProvider ?? new BrowserCouncilBicanhCodeEvidenceProvider();

    this.evidenceMemory = evidenceMemory ?? new CouncilWorkingMemoryRuntime();

    this.workingMemory =
      new CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation(
        decisionMemory,
        this.evidenceMemory,
        realityProofVerificationProvider,
      );

    this.acquisition = new CouncilAutonomousEvidenceAcquisition(
      provider,
      undefined,
      realityProofVerificationProvider,
    );
  }

  async invoke(
    request: CouncilBicanhAutonomousEvidenceWorkRequest,
  ): Promise<CouncilBicanhAutonomousEvidenceWorkResponse> {
    request.assertExecutionLease?.();
    const createdAt = new Date().toISOString();

    let lifecycle: CouncilBicanhAutonomousEvidenceWorkLifecycle = {
      workId: request.workId,

      objective: request.objective,

      status: "CREATED",

      createdAt,
    };

    lifecycle = {
      ...lifecycle,

      status: "RUNNING",

      startedAt: new Date().toISOString(),
    };

      const acquisition = await this.acquisition.acquire({
        requester: request.requester,

        workId: request.workId,

        objective: request.objective,

        question: request.question,

        checkpoint: request.checkpoint,

        resource: request.resource,

        securityContext: request.securityContext,
        assertExecutionLease: request.assertExecutionLease,
      });
      request.assertExecutionLease?.();
      const authority = councilEvidenceAuthorityEvaluator.evaluate(
        acquisition.bundle,
      );

      console.error(
        "=== AUTONOMOUS EVIDENCE AUTHORITY GATE ===",
        JSON.stringify(
          {
            bundleIsNull: acquisition.bundle === null,

            acquisitionAvailable: acquisition.available,

            authorityAuthoritative: authority.authoritative,

            authority,
          },
          null,
          2,
        ),
      );

      console.error(
        "=== AUTONOMOUS EVIDENCE FAILURE DIAGNOSTIC ===",
        JSON.stringify(
          {
            hasBundle: acquisition.bundle !== null,

            acquisitionAvailable: acquisition.available,

            responseAccepted: acquisition.response?.accepted,

            responseAvailable: acquisition.response?.available,

            responseBundle: acquisition.response?.bundle !== null,

            authority,

            manifest: acquisition.bundle?.manifest,

            resource: acquisition.request?.resource,

            checkpoint: request.checkpoint,

            workId: request.workId,
          },
          null,
          2,
        ),
      );

      if (
        acquisition.bundle === null ||
        acquisition.available !== true ||
        !authority.authoritative
      ) {
        throw new Error(
          "Council autonomous evidence work requires authoritative evidence bundle",
        );
      }

      const evidenceContent = acquisition.bundle.content;

      request.assertExecutionLease?.();
      const result = await this.workingMemory.invoke({
        requester: request.requester,

        workId: request.workId,

        objective: request.objective,

        checkpoint: request.checkpoint,

        question: request.question,

        evidenceBundle: acquisition.bundle,

        realityInspection: request.realityInspection ?? null,

        securityContext: request.securityContext,
        assertExecutionLease: request.assertExecutionLease,
      });
      request.assertExecutionLease?.();

      const context = result.entry.context;

      const evidenceAvailable =
        acquisition.available === true && authority.authoritative;

      lifecycle = {
        ...lifecycle,

        status: "COMPLETED",

        completedAt: new Date().toISOString(),
      };

      return {
        kind: "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK",

        workId: request.workId,

        objective: request.objective,

        checkpoint: context.checkpoint,

        assessment: context.assessment,

        severity: context.severity,

        decisionReady: context.decisionReady,

        evidenceAvailable,

        authority,

        evidenceContent,

        fileEvidenceContent: context.fileEvidenceContent,

        remembered: result.remembered,

        decisionContext: context,

        workingMemoryEntry: result.entry,

        summary:
          "Council autonomously acquired authoritative Bí Cảnh evidence, established decision context, and remembered the resulting state.",

        lifecycle,

        createdAt,
      };
  }
}
