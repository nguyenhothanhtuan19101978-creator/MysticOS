import { queryBus } from "../../communication";

import {
  captureCurrentEvidenceContent,
} from "../../bicanh/evidence/EvidenceContentCapture";

import {
  BrowserEvidenceRuntimeSource,
} from "../../bicanh/evidence/runtime/BrowserEvidenceRuntimeSource";

import {
  CouncilBicanhEvidenceBundleInvocation,
} from "../../bicanh/consultation/evidence/CouncilBicanhEvidenceBundleInvocation";

import {
  CouncilConsultationChannel,
} from "../../bicanh/consultation/channel/CouncilConsultationChannel";

import {
  CouncilBicanhEvidenceManifestInvocation,
} from "../../bicanh/consultation/evidence/CouncilBicanhEvidenceManifestInvocation";

import type {
  CouncilBicanhEvidenceBundleRequest,
} from "../../bicanh/evidence/bundle/CouncilBicanhEvidenceBundleContract";

import {
  CouncilBicanhRealityAssessmentInvocation,
} from "../../bicanh/consultation/evidence/CouncilBicanhRealityAssessmentInvocation";

import {
  CouncilBicanhEvidenceDecisionContextInvocation,
} from "../../bicanh/consultation/evidence/CouncilBicanhEvidenceDecisionContextInvocation";

import {
  CouncilWorkingMemoryRuntime,
} from "../../bicanh/consultation/memory/CouncilWorkingMemoryRuntime";


export async function bootCommunication(): Promise<void> {

  const councilWorkingMemory =
    new CouncilWorkingMemoryRuntime();


  queryBus.register(
    "GET_CONTENT",
    () => {

      return captureCurrentEvidenceContent();

    },
  );


  queryBus.register(
    "GET_RUNTIME",
    () => {

      return new BrowserEvidenceRuntimeSource().capture();

    },
  );


  queryBus.register(
    "GET_EVIDENCE_BUNDLE",
    (payload) => {

      return new CouncilBicanhEvidenceBundleInvocation()
        .invoke(
          payload as CouncilBicanhEvidenceBundleRequest,
        );

    },
  );


  queryBus.register(
    "GET_BICANH_REALITY_ASSESSMENT",
    (payload) => {

      return new CouncilBicanhRealityAssessmentInvocation()
        .invoke(
          payload as {
            requester: string;
            checkpoint: string;
          },
        );

    },
  );


  queryBus.register(
    "GET_EVIDENCE_MANIFEST",
    () => {

      return new CouncilBicanhEvidenceManifestInvocation()
        .invoke({
          requester: "COUNCIL",
        });

    },
  );


  queryBus.register(
    "GET_COUNCIL_WORKING_MEMORY",
    (payload) => {

      const request =
        payload as {
          checkpoint?: string;
        };


      return councilWorkingMemory.recall(
        request.checkpoint,
      );

    },
  );


  queryBus.register(
    "GET_BICANH_EVIDENCE_DECISION_CONTEXT",
    (payload) => {

      return new CouncilBicanhEvidenceDecisionContextInvocation()
        .invoke(
          payload as {
            requester: string;
            checkpoint: string;
            question: string;
          },
        );

    },
  );


  const consultationChannel =
    new CouncilConsultationChannel();


  consultationChannel.register();


  console.log(
    "Communication ONLINE",
  );


  console.log(
    "Council -> Bi Canh Consultation Channel ONLINE",
  );

}