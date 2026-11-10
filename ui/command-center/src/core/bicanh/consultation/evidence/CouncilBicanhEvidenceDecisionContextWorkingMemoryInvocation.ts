import {
  CouncilBicanhEvidenceDecisionContextInvocation,
} from "./CouncilBicanhEvidenceDecisionContextInvocation";


import {
  CouncilDecisionContextWorkingMemoryRuntime,
} from "../memory/CouncilDecisionContextWorkingMemoryRuntime";


import {
  CouncilWorkingMemoryRuntime,
} from "../memory/CouncilWorkingMemoryRuntime";


import type {
  CouncilBicanhEvidenceDecisionContext,
} from "./CouncilBicanhEvidenceDecisionContextContract";


import type {
  CouncilDecisionContextWorkingMemoryEntry,
} from "../memory/CouncilDecisionContextWorkingMemoryContract";


import type {
  CouncilBicanhEvidenceBundle,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";


import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";


import type {
  RealityInspectionReport,
} from "../../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport";

import type {
  CouncilBicanhRealityProofVerificationProvider,
} from "../../evidence/verification/CouncilBicanhRealityProofVerificationProvider";

export interface CouncilBicanhEvidenceDecisionContextWorkingMemoryRequest {

  readonly requester:
    string;


  readonly workId?:
    string;


  readonly objective?:
    string;


  readonly checkpoint:
    string;


  readonly question:
    string;


  readonly resource?:
    string;


  readonly realityInspection?:
    RealityInspectionReport | null;


  readonly evidenceBundle?:
    CouncilBicanhEvidenceBundle;


  readonly securityContext:
    SecurityContext;

  readonly assertExecutionLease?: () => void;

}



export interface CouncilBicanhEvidenceDecisionContextWorkingMemoryResponse {

  readonly kind:
    "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY";


  readonly checkpoint:
    string;


  readonly assessment:
    CouncilBicanhEvidenceDecisionContext["assessment"];


  readonly severity:
    CouncilBicanhEvidenceDecisionContext["severity"];


  readonly decisionReady:
    boolean;


  readonly remembered:
    boolean;


  readonly entry:
    CouncilDecisionContextWorkingMemoryEntry;


  readonly createdAt:
    string;

}




export class CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation {


  private readonly contextInvocation:
  CouncilBicanhEvidenceDecisionContextInvocation;


  private readonly workingMemory:
    CouncilDecisionContextWorkingMemoryRuntime;



  private readonly evidenceMemory:
  CouncilWorkingMemoryRuntime;


constructor(
workingMemory: CouncilDecisionContextWorkingMemoryRuntime,
evidenceMemory: CouncilWorkingMemoryRuntime,
realityProofVerificationProvider?: CouncilBicanhRealityProofVerificationProvider,
) {
this.workingMemory = workingMemory;

this.evidenceMemory = evidenceMemory;

this.contextInvocation =
new CouncilBicanhEvidenceDecisionContextInvocation(
realityProofVerificationProvider,
);
}


  async invoke(

    request:
      CouncilBicanhEvidenceDecisionContextWorkingMemoryRequest,

  ):
    Promise<
      CouncilBicanhEvidenceDecisionContextWorkingMemoryResponse
    > {


    request.assertExecutionLease?.();
    const context =
      await this.contextInvocation.invoke({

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


        resource:
          request.resource,


        realityInspection:
          request.realityInspection ?? null,


        evidenceBundle:
          request.evidenceBundle,


        securityContext:
          request.securityContext,

      });
    request.assertExecutionLease?.();



    request.assertExecutionLease?.();
    const entry =
      await this.workingMemory.rememberDurably(
        request.requester,
        context,
      );
    request.assertExecutionLease?.();



    if (request.evidenceBundle) {

      request.assertExecutionLease?.();
      const bundle =
        request.evidenceBundle;



      await this.evidenceMemory.recordFindingDurably({

        kind:
          "COUNCIL_BICANH_EVIDENCE_FINDING",



        checkpoint:
          bundle.checkpoint,

        workId:
          request.workId ?? context.workId,



        assessment:
          context.assessment,



        severity:
          context.severity,



        evidenceAvailable:
          bundle.available,



        contentAvailable:
          Boolean(
            bundle.content,
          ),



        runtimeAvailable:
          bundle.runtime.available,



        manifestComplete:
          bundle.manifest.complete,



        runtimeSource:
          bundle.runtime.capability,



        runtimeRendering:
          false,



        runtimeOnline:
          bundle.runtime.available,



        runtimeHealthErrors:
          [],



        runtimeHealthWarnings:
          [],



        fileEvidenceContent:
          null,



        capturedAt:
          bundle.capturedAt,



        finding:
          context.decisionReady
            ? "Evidence decision context ready"
            : "Evidence decision context requires validation",



        recommendation:
          context.decisionReady
            ? "Proceed to decision handoff"
            : "Collect more evidence",

      });
      request.assertExecutionLease?.();

    }



    return {

      kind:
        "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY",



      checkpoint:
        context.checkpoint,



      assessment:
        context.assessment,



      severity:
        context.severity,



      decisionReady:
        context.decisionReady,



      remembered:
        true,



      entry,



      createdAt:
        new Date().toISOString(),

    };

  }




  recall(
    checkpoint?:
      string,
  ) {

    return this.workingMemory.recall(
      checkpoint,
    );

  }




  recallEvidence(
    checkpoint?:
      string,
  ) {

    return this.evidenceMemory.recall(
      checkpoint,
    );

  }




  size(): number {

    return this.workingMemory.size();

  }




  clear(): void {

    this.workingMemory.clear();

  }

}