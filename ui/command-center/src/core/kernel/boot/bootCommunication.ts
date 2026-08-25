import {
  queryBus,
} from "../../communication";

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

import {
  CouncilBicanhEvidenceRetrievalService,
} from "../../bicanh/evidence/retrieval/CouncilBicanhEvidenceRetrievalService";


export async function bootCommunication(): Promise<void> {

  const councilWorkingMemory =
    new CouncilWorkingMemoryRuntime();


  const evidenceRetrievalService =
  new CouncilBicanhEvidenceRetrievalService();

  //
  // Evidence Content
  //
  queryBus.register(
  "GET_CONTENT",
  () => {

    return {
      source: "BICANH",
      capability: "GET_CONTENT",
      available: true,
      content: captureCurrentEvidenceContent(),
      retrievedAt: new Date().toISOString(),
    };

  },
);


  ///
// Runtime Snapshot
//
queryBus.register(
  "GET_RUNTIME",
  () => {

    const snapshot =
      new BrowserEvidenceRuntimeSource()
        .capture();


    return {
      available: true,

      ...snapshot,
    };

  },
);

//
// File Evidence Retrieval
//
queryBus.register(
  "GET_FILE_EVIDENCE",
  (payload) => {

    return evidenceRetrievalService
      .retrieve(
        payload as {
          requester: string;
          resourceId: string;
          resource: string;
        },
      );

  },
);

  //
  // Evidence Bundle
  //
  queryBus.register(
    "GET_EVIDENCE_BUNDLE",
    (payload) => {

      const request =
        payload ??
        {
          requester: "COUNCIL",
          checkpoint: "BOOT",
        };


      return new CouncilBicanhEvidenceBundleInvocation()
        .invoke(
          request as CouncilBicanhEvidenceBundleRequest,
        );

    },
  );



  //
  // Reality Assessment
  //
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



  //
  // Evidence Manifest
  //
  queryBus.register(
    "GET_EVIDENCE_MANIFEST",
    () => {

      return new CouncilBicanhEvidenceManifestInvocation()
        .invoke(
          {
            requester: "COUNCIL",
          },
        );

    },
  );



  //
  // Council Working Memory
  //
  queryBus.register(
    "GET_COUNCIL_WORKING_MEMORY",
    (payload) => {


      const request =
        payload as {
          checkpoint?: string;
        };


      return councilWorkingMemory
        .recall(
          request.checkpoint,
        );

    },
  );



  //
  // Decision Context
  //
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



  //
  // Consultation Channel
  //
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