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

import {
  BrowserCouncilBicanhDashboardSnapshotProvider,
} from "../../bicanh/evidence/dashboard/BrowserCouncilBicanhDashboardSnapshotProvider";

import type {
  EvidenceContentSnapshot,
} from "../../bicanh/evidence/content/EvidenceContentContract";

import {
  BicanhConsultationGateway,
} from "../../bicanh/consultation/BicanhConsultationGateway";


export async function bootCommunication(): Promise<void> {

  const councilWorkingMemory =
    new CouncilWorkingMemoryRuntime();


  const evidenceRetrievalService =
  new CouncilBicanhEvidenceRetrievalService();

  const dashboardSnapshotProvider =
  new BrowserCouncilBicanhDashboardSnapshotProvider();


  const councilConsultationGateway =
  new BicanhConsultationGateway();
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

//
// Dashboard Snapshot
//
queryBus.register(
  "GET_DASHBOARD_SNAPSHOT",
  () => {

    return dashboardSnapshotProvider.capture();

  },
);
//
// Browser Council Bridge
//
if (typeof window !== "undefined") {

  window.__MYSTICOS_COUNCIL_GET_DASHBOARD_SNAPSHOT__ =
    () =>
      queryBus.execute<EvidenceContentSnapshot>({
        name:
          "GET_DASHBOARD_SNAPSHOT",

        payload: {
          requester:
            "COUNCIL",
        },
      });


  window.__MYSTICOS_COUNCIL_CONSULT__ =
    (
      question: string,
    ) =>
      councilConsultationGateway.consult({
        requester:
  "COUNCIL",
        kind:
          "EVIDENCE",

        question,
      });

}

//
// Dashboard Snapshot
//
queryBus.register(
  "GET_DASHBOARD_SNAPSHOT",
  () => {

    return captureCurrentEvidenceContent()
      .content;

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
queryBus.registerAsync(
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
queryBus.registerAsync(
  "GET_EVIDENCE_MANIFEST",
  async (payload) => {

    const request =
      (
        payload ??
        {
          requester:
            "COUNCIL",

          checkpoint:
            "LIVE",
        }
      ) as {
        requester:
          string;

        checkpoint?:
          string;

        resource?:
          string;
      };


    return await new CouncilBicanhEvidenceManifestInvocation()
      .invoke({

        requester:
          request.requester,

        checkpoint:
          request.checkpoint ??
          "LIVE",

        resource:
          request.resource,

      });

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