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

import {
  CouncilBicanhEvidenceDecisionContextProvenanceInvocation,
} from "../../bicanh/consultation/evidence/CouncilBicanhEvidenceDecisionContextProvenanceInvocation";

import {
  CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation,
} from "../../bicanh/consultation/evidence/CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation";

import {
  CouncilDecisionContextWorkingMemoryRuntime,
} from "../../bicanh/consultation/memory/CouncilDecisionContextWorkingMemoryRuntime";

/**
 * MysticOS Communication Boot
 *
 * Council
 *   ↓
 * Consultation Channel
 *   ↓
 * Bí Cảnh
 *   ↓
 * Evidence
 *   ├── GET_CONTENT
 *   ├── GET_RUNTIME
 *   ├── GET_FILE_EVIDENCE
 *   ├── GET_EVIDENCE_MANIFEST
 *   ├── GET_EVIDENCE_BUNDLE
 *   ├── GET_BICANH_REALITY_ASSESSMENT
 *   └── GET_BICANH_EVIDENCE_DECISION_CONTEXT
 *
 * Decision Context is the 014.x bridge between
 * observed Reality Evidence and Council decision readiness.
 */
export async function bootCommunication(): Promise<void> {


  /*
   * ============================================================
   * RUNTIME SERVICES
   * ============================================================
   */


  const councilWorkingMemory =
    new CouncilWorkingMemoryRuntime();

const councilDecisionContextWorkingMemory =
  new CouncilDecisionContextWorkingMemoryRuntime();


  const evidenceRetrievalService =
    new CouncilBicanhEvidenceRetrievalService();


  const dashboardSnapshotProvider =
    new BrowserCouncilBicanhDashboardSnapshotProvider();


  const councilConsultationGateway =
    new BicanhConsultationGateway();

const councilDecisionContextWorkingMemoryInvocation =
  new CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation(
    councilDecisionContextWorkingMemory,
  );



  /*
   * ============================================================
   * EVIDENCE CONTENT
   *
   * Council → Bí Cảnh → GET_CONTENT
   * ============================================================
   */


  queryBus.register(
    "GET_CONTENT",
    () => {

      return {

        source:
          "BICANH",

        capability:
          "GET_CONTENT",

        available:
          true,

        content:
          captureCurrentEvidenceContent(),

        retrievedAt:
          new Date().toISOString(),

      };

    },
  );

   /*
 * ============================================================
 * EVIDENCE CONTENT
 *
 * Council → Bí Cảnh → GET_CONTENT → live DOM
 * ============================================================
 */



  /*
   * ============================================================
   * DASHBOARD SNAPSHOT
   *
   * Council → Bí Cảnh → live browser surface
   * ============================================================
   */


  queryBus.register(
    "GET_DASHBOARD_SNAPSHOT",
    () => {

      return dashboardSnapshotProvider.capture();

    },
  );



  /*
   * ============================================================
   * BROWSER COUNCIL BRIDGE
   *
   * Exposes live Council-facing capabilities to browser runtime.
   * ============================================================
   */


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



  /*
   * ============================================================
   * RUNTIME SNAPSHOT
   *
   * Council → Bí Cảnh → GET_RUNTIME
   * ============================================================
   */


  queryBus.register(
    "GET_RUNTIME",
    () => {

      const snapshot =
        new BrowserEvidenceRuntimeSource()
          .capture();


      return {

        available:
          true,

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

    const request =
      payload as {
        requester:
          string;

        resource:
          string;
      };


    return evidenceRetrievalService
      .retrieve({

        requester:
          request.requester,

        resource:
          request.resource,

      });

  },
);



  /*
   * ============================================================
   * EVIDENCE BUNDLE
   *
   * 013.x
   *
   * GET_CONTENT
   * GET_RUNTIME
   * GET_FILE_EVIDENCE
   * GET_MANIFEST
   *       ↓
   * CouncilBicanhEvidenceBundleAssembler
   * ============================================================
   */


  queryBus.register(
    "GET_EVIDENCE_BUNDLE",
    (payload) => {

      const request =
        payload ??
        {

          requester:
            "COUNCIL",

          checkpoint:
            "BOOT",

        };


      return new CouncilBicanhEvidenceBundleInvocation()
        .invoke(
          request as CouncilBicanhEvidenceBundleRequest,
        );

    },
  );



  /*
   * ============================================================
   * REALITY ASSESSMENT
   *
   * 014.1
   *
   * Evidence Bundle
   *       ↓
   * Evidence Finding Consumer
   *       ↓
   * OBSERVED / PARTIAL / UNAVAILABLE
   *       ↓
   * INFO / WARNING / CRITICAL
   * ============================================================
   */


  queryBus.register(
    "GET_BICANH_REALITY_ASSESSMENT",
    (payload) => {

      return new CouncilBicanhRealityAssessmentInvocation()
        .invoke(

          payload as {

            requester:
              string;

            checkpoint:
              string;

            resource?:
              string;

          },

        );

    },
  );



  /*
   * ============================================================
   * EVIDENCE MANIFEST
   *
   * 013.x / 014.x supporting capability
   * ============================================================
   */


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



  /*
   * ============================================================
   * COUNCIL WORKING MEMORY
   *
   * Council can recall evidence-derived working state.
   * ============================================================
   */


  queryBus.register(
    "GET_COUNCIL_WORKING_MEMORY",
    (payload) => {


      const request =
        (
          payload ??
          {}
        ) as {

          checkpoint?:
            string;

        };


      return councilWorkingMemory
        .recall(
          request.checkpoint,
        );

    },
  );



  /*
   * ============================================================
   * DECISION CONTEXT
   *
   * MCK-BI-CANH-CONSULTATION-014.3
   *
   * Reality Assessment
   *       +
   * Dashboard Snapshot
   *       +
   * Evidence Content
   *       ↓
   * Council Evidence Decision Context
   *
   * decisionReady =
   *     assessment === "OBSERVED"
   * ============================================================
   */


  queryBus.register(
    "GET_BICANH_EVIDENCE_DECISION_CONTEXT",
    (payload) => {

      return new CouncilBicanhEvidenceDecisionContextInvocation()
        .invoke(

          payload as {

            requester:
              string;

            checkpoint:
              string;

            question:
              string;

            resource?:
              string;

          },

        );

    },
  );

//
// Decision Context Provenance
//
queryBus.registerAsync(
  "GET_BICANH_EVIDENCE_DECISION_CONTEXT_PROVENANCE",
  async (payload) => {

    const request =
      (
        payload ??
        {
          requester:
            "COUNCIL",

          checkpoint:
            "LIVE",

          question:
            "Dashboard hiện tại có trạng thái gì?",
        }
      ) as {
        requester:
          string;

        checkpoint:
          string;

        question:
          string;
      };


    return await new CouncilBicanhEvidenceDecisionContextProvenanceInvocation()
      .invoke({

        requester:
          request.requester,

        checkpoint:
          request.checkpoint,

        question:
          request.question,

      });

  },
);
//
// Decision Context Working Memory
//
queryBus.registerAsync(
  "GET_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY",
  async (payload) => {

    const request =
      payload as {
        requester: string;
        checkpoint: string;
        question: string;
      };


    return await councilDecisionContextWorkingMemoryInvocation
      .invoke({

        requester:
          request.requester,

        checkpoint:
          request.checkpoint,

        question:
          request.question,

      });

  },
);

queryBus.register(
  "GET_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY_RECALL",
  (payload) => {

    const request =
      (
        payload ??
        {}
      ) as {
        checkpoint?: string;
      };


    return councilDecisionContextWorkingMemoryInvocation
      .recall(
        request.checkpoint,
      );

  },
);
  /*
   * ============================================================
   * COUNCIL CONSULTATION CHANNEL
   *
   * Final communication surface:
   *
   * Council
   *   ↓
   * Consultation Channel
   *   ↓
   * Bí Cảnh
   * ============================================================
   */


  const consultationChannel =
    new CouncilConsultationChannel();


  consultationChannel.register();



  /*
   * ============================================================
   * COMMUNICATION STATUS
   * ============================================================
   */


  console.log(
    "Communication ONLINE",
  );


  console.log(
    "Council -> Bi Canh Consultation Channel ONLINE",
  );

}