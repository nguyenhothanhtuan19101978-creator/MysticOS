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


import type {
  CouncilBicanhEvidenceFileProvider,
} from "../../bicanh/evidence/retrieval/CouncilBicanhEvidenceFileProvider";


import {
  BrowserCouncilBicanhEvidenceFileProvider,
} from "../../bicanh/evidence/retrieval/BrowserCouncilBicanhEvidenceFileProvider";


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


/**
 * MysticOS Communication Boot
 *
 * Council
 *   Ã¢â€ â€œ
 * Consultation Channel
 *   Ã¢â€ â€œ
 * BÃƒÂ­ CÃ¡ÂºÂ£nh
 *   Ã¢â€ â€œ
 * Evidence
 *   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ GET_CONTENT
 *   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ GET_RUNTIME
 *   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ GET_FILE_EVIDENCE
 *   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ GET_EVIDENCE_MANIFEST
 *   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ GET_EVIDENCE_BUNDLE
 *   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ GET_BICANH_REALITY_ASSESSMENT
 *   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ GET_BICANH_EVIDENCE_DECISION_CONTEXT
 *
 * Decision Context is the 014.x bridge between
 * observed Reality Evidence and Council decision readiness.
 */
export async function bootCommunication(
  evidenceFileProvider:
    CouncilBicanhEvidenceFileProvider =
      new BrowserCouncilBicanhEvidenceFileProvider(),
): Promise<void> {


  /*
   * ============================================================
   * RUNTIME SERVICES
   * ============================================================
   */


  const councilWorkingMemory =
    new CouncilWorkingMemoryRuntime();


  const evidenceRetrievalService =
    new CouncilBicanhEvidenceRetrievalService(
      evidenceFileProvider,
    );


  const dashboardSnapshotProvider =
    new BrowserCouncilBicanhDashboardSnapshotProvider();


  const councilConsultationGateway =
    new BicanhConsultationGateway();



  /*
   * ============================================================
   * EVIDENCE CONTENT
   *
   * Council ? BÃ­ C?nh ? GET_CONTENT ? live DOM
   * ============================================================
   */

  queryBus.register(
    "GET_CONTENT",
    () => {
      return captureCurrentEvidenceContent();
    },
  );

  /*
   * ============================================================
   * DASHBOARD SNAPSHOT
   *
   * Council Ã¢â€ â€™ BÃƒÂ­ CÃ¡ÂºÂ£nh Ã¢â€ â€™ live browser surface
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
      async (
        question: string,
      ) =>
        await councilConsultationGateway.consult({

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
   * Council Ã¢â€ â€™ BÃƒÂ­ CÃ¡ÂºÂ£nh Ã¢â€ â€™ GET_RUNTIME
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
   *       Ã¢â€ â€œ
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
   *       Ã¢â€ â€œ
   * Evidence Finding Consumer
   *       Ã¢â€ â€œ
   * OBSERVED / PARTIAL / UNAVAILABLE
   *       Ã¢â€ â€œ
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
   *       Ã¢â€ â€œ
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
            "Dashboard hiÃ¡Â»â€¡n tÃ¡ÂºÂ¡i cÃƒÂ³ trÃ¡ÂºÂ¡ng thÃƒÂ¡i gÃƒÂ¬?",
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


    return await new CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation()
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
  /*
   * ============================================================
   * COUNCIL CONSULTATION CHANNEL
   *
   * Final communication surface:
   *
   * Council
   *   Ã¢â€ â€œ
   * Consultation Channel
   *   Ã¢â€ â€œ
   * BÃƒÂ­ CÃ¡ÂºÂ£nh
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
