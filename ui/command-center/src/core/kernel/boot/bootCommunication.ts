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
  councilConsultationChannelRuntime,
} from "../../bicanh/consultation/channel/CouncilConsultationChannelRuntime";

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

import type {
  CouncilRealityInspectionProvider,
} from "../../bicanh/consultation/reality/CouncilRealityInspectionProvider";


import {
  BrowserCouncilBicanhEvidenceFileProvider,
} from "../../bicanh/evidence/retrieval/BrowserCouncilBicanhEvidenceFileProvider";


import {
  BrowserCouncilBicanhDashboardSnapshotProvider,
} from "../../bicanh/evidence/dashboard/BrowserCouncilBicanhDashboardSnapshotProvider";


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

import {
  CouncilBicanhAutonomousEvidenceWorkInvocation,
} from "../../bicanh/consultation/evidence/CouncilBicanhAutonomousEvidenceWorkInvocation";

import {
  CouncilDailyWorkInvocation,
} from "../../bicanh/consultation/daily/CouncilDailyWorkInvocation";

import {
  CouncilWorkLoop,
} from "../../council/work/CouncilWorkLoop";

import {
  CouncilDecisionHandoffConsumer,
} from "../../council/work/CouncilDecisionHandoffConsumer";

import type {
  CouncilAuthorizedDecisionHandoff,
} from "../../council/work/CouncilAuthorizedDecisionHandoffContract";

import {
  CouncilDecisionRequestFormation,
} from "../../council/work/CouncilDecisionRequestFormation";


import {
  CouncilBicanhAutonomousEvidenceWorkProvenanceInvocation,
} from "../../bicanh/consultation/evidence/CouncilBicanhAutonomousEvidenceWorkProvenanceInvocation";

import {
  CouncilBicanhRealityInspectionInvocation,
} from "../../bicanh/consultation/reality/CouncilBicanhRealityInspectionInvocation";

import {
  securityEnforcementChain,
} from "../../security/enforcement/SecurityEnforcementChain";

import type {
    SecurityContext,
} from "../../security/context/SecurityContextTypes";

import {
  securityContextManager,
} from "../../security/context/SecurityContextManager";

import {
  BrowserCouncilBicanhCodeEvidenceProvider,
} from "../../bicanh/evidence/retrieval/BrowserCouncilBicanhCodeEvidenceProvider";

import type {
  CouncilBicanhCodeEvidenceProvider,
} from "../../bicanh/evidence/retrieval/CouncilBicanhCodeEvidenceProvider";

import {
  CouncilRealityInspectionHttpProvider,
} from "../../bicanh/consultation/reality/CouncilRealityInspectionHttpProvider.js";
import {
  CouncilAuthorizedDecisionInvocation,
} from "../../council/work/CouncilAuthorizedDecisionInvocation";

import {
  CouncilKnowledgeDecisionContextInvocation,
} from "../../bicanh/consultation/graph/CouncilKnowledgeDecisionContextInvocation";

import {
  CouncilKnowledgeDecisionContextProvenanceInvocation,
} from "../../bicanh/consultation/graph/CouncilKnowledgeDecisionContextProvenanceInvocation";

import {
  CouncilDecisionMemoryStore,
} from "../../bicanh/consultation/memory/CouncilDecisionMemoryStore";

import {
  CouncilKnowledgeGraphRuntime,
} from "../../bicanh/consultation/runtime/CouncilKnowledgeGraphRuntime";

import {
  CouncilDecisionExecution,
} from "../../council/decision/CouncilDecisionExecution";


import {
  CouncilRealityInspectionMemoryIntegration,
} from "../../bicanh/consultation/reality/CouncilRealityInspectionMemoryIntegration";

import {
  CouncilEvidenceWorkingMemoryStore,
} from "../../bicanh/consultation/memory/CouncilEvidenceWorkingMemoryStore";

import {
  FounderCouncilRuntime,
} from "../../founder/council/FounderCouncilRuntime";

import {
  FounderCouncilContextInvocation,
} from "../../founder/council/FounderCouncilContextInvocation";

import {
  securityContextIntegrityGate,
} from "../../security/context/integrity/SecurityContextIntegrityGate";

import type {
  PlaywrightBrowserScreenshotProvider,
} from "../../bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider";

import type {
  CouncilBicanhRealityProofVerificationProvider,
} from "../../bicanh/evidence/verification/CouncilBicanhRealityProofVerificationProvider";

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
export async function bootCommunication(
  evidenceFileProvider:
    CouncilBicanhEvidenceFileProvider =
      new BrowserCouncilBicanhEvidenceFileProvider(),

  codeEvidenceProvider:
    CouncilBicanhCodeEvidenceProvider =
      new BrowserCouncilBicanhCodeEvidenceProvider(),

  realityInspectionProvider:
    CouncilRealityInspectionProvider =
      new CouncilRealityInspectionHttpProvider(),

  browserEvidenceProvider:
    PlaywrightBrowserScreenshotProvider | null =
      null,

  realityProofVerificationProvider:
    CouncilBicanhRealityProofVerificationProvider | null =
      null,
): Promise<void> {
  /*
   * ============================================================
   * RUNTIME SERVICES
   * ============================================================
   */


  const councilEvidenceWorkingMemory =
  new CouncilEvidenceWorkingMemoryStore();


const councilWorkingMemory =
  new CouncilWorkingMemoryRuntime(
    councilEvidenceWorkingMemory,
  );

  new CouncilDecisionHandoffConsumer();

  
  const councilDecisionContextWorkingMemory =
    new CouncilDecisionContextWorkingMemoryRuntime();


  const evidenceRetrievalService =
    new CouncilBicanhEvidenceRetrievalService(
      evidenceFileProvider,
    );


  const dashboardSnapshotProvider =
    new BrowserCouncilBicanhDashboardSnapshotProvider();


  const councilConsultationGateway =
    new BicanhConsultationGateway();


  const councilDecisionContextWorkingMemoryInvocation =
  new CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation(
    councilDecisionContextWorkingMemory,
    councilWorkingMemory,
  );


  const councilAutonomousEvidenceWorkInvocation =
  new CouncilBicanhAutonomousEvidenceWorkInvocation(
    councilDecisionContextWorkingMemory,
    codeEvidenceProvider,
    councilWorkingMemory,
  );

  const councilBicanhAutonomousEvidenceWorkProvenanceInvocation =
  new CouncilBicanhAutonomousEvidenceWorkProvenanceInvocation();
  

  const councilDailyWorkInvocation =
  new CouncilDailyWorkInvocation();


  const councilWorkLoop =
  new CouncilWorkLoop();


  const councilDecisionMemory =
    new CouncilDecisionMemoryStore();


  const councilKnowledgeGraphRuntime =
    new CouncilKnowledgeGraphRuntime(
      councilDecisionMemory,
    );


  councilKnowledgeGraphRuntime.start();

  const founderCouncilRuntime =
  new FounderCouncilRuntime(
    councilDecisionMemory
  );

founderCouncilRuntime.start();

  const founderCouncilContextInvocation =
  new FounderCouncilContextInvocation(
    founderCouncilRuntime,
  );
 
  const councilDecisionExecution =
    new CouncilDecisionExecution(
      councilDecisionMemory,
      councilKnowledgeGraphRuntime,
    );


  const councilKnowledgeDecisionContextInvocation =
  new CouncilKnowledgeDecisionContextInvocation();


const councilKnowledgeDecisionContextProvenanceInvocation =
  new CouncilKnowledgeDecisionContextProvenanceInvocation();


  const councilRealityInspectionMemoryIntegration =
    new CouncilRealityInspectionMemoryIntegration(
      councilWorkingMemory.getStore(),
    );

const councilBicanhRealityInspectionInvocation =
  new CouncilBicanhRealityInspectionInvocation(
    realityInspectionProvider,
    councilRealityInspectionMemoryIntegration,
  );

  /*
   * ============================================================
   * EVIDENCE CONTENT
   *
   * Council → Bí Cảnh → GET_CONTENT → live DOM
   * ============================================================
   */
  const councilDecisionRequestFormation =
    new CouncilDecisionRequestFormation();
    const councilAuthorizedDecisionInvocation =
  new CouncilAuthorizedDecisionInvocation();
 queryBus.registerAsync(
  "GET_CONTENT",
  async (payload) => {

    const request =
      payload as {
        requester: string;
        resource?: string;
        securityContext:
          import("../../security/context/SecurityContextTypes")
            .SecurityContext;
      };

    const security =
      securityEnforcementChain.enforce({
        context: request.securityContext,
        capability: "EVIDENCE_READ",
        resource: "GET_CONTENT",
      });

    if (!security.allowed) {
      throw new Error(
        security.reason,
      );
    }

    if (browserEvidenceProvider) {

      const snapshot =
        await browserEvidenceProvider.captureContent();

      return {
        source: "BICANH" as const,
        capability: "GET_CONTENT" as const,
        available: true,
        content: snapshot,
        retrievedAt: new Date().toISOString(),
      };
    }

    return captureCurrentEvidenceContent();

  },
);
  queryBus.register(
  "GET_FOUNDER_COUNCIL_DECISION_CONTEXT",
  (payload) => {

    return founderCouncilContextInvocation.invoke(
      payload ?? {},
    );

  },
);

   
  /*
   * ============================================================
   * DASHBOARD SNAPSHOT
   *
   * Council → Bí Cảnh → live browser surface
   * ============================================================
   */

 queryBus.registerAsync(
  "GET_DASHBOARD_SNAPSHOT",
  async (payload) => {
    const request =
      payload as {
        requester:
          string;

        securityContext:
          import("../../security/context/SecurityContextTypes")
            .SecurityContext;
      };


    const security =
      securityEnforcementChain.enforce({

        context:
          request.securityContext,

        capability:
          "EVIDENCE_READ",

        resource:
          "GET_DASHBOARD_SNAPSHOT",

      });


    if (!security.allowed) {

      throw new Error(
        security.reason,
      );

    }


    if (browserEvidenceProvider) {
  const snapshot =
    await browserEvidenceProvider.captureContent();

  return snapshot;
}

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
  () => {

    throw new Error(
      "GET_DASHBOARD_SNAPSHOT requires request-scoped SecurityContext",
    );

  };


    window.__MYSTICOS_COUNCIL_CONSULT__ =
  async (
    question: string,
  ) => {

    const securityContext =
      securityContextManager.getContext();

    if (!securityContext) {

      throw new Error(
        "Council consultation requires request-scoped SecurityContext",
      );

    }

    const resourceMatch =
      question.match(
        /(?:evidence resource|resource)\s*:\s*(\/evidence\/\S+)/i,
      );

    const resource =
      resourceMatch?.[1];

    return await councilConsultationGateway.consult({

      requester:
        "COUNCIL",

      kind:
        "EVIDENCE",

      question,

      resource,

      securityContext,

    });

  };

 }


  /*
   * ============================================================
   * RUNTIME SNAPSHOT
   *
   * Council → Bí Cảnh → GET_RUNTIME
   * ============================================================
   */

 queryBus.registerAsync(
  "GET_RUNTIME",
  async (payload) => {

    const request =
      payload as {
        requester: string;
        resource?: string;
        securityContext: SecurityContext;
      };

    if (!request.securityContext) {
      throw new Error(
        "GET_RUNTIME requires request-scoped SecurityContext",
      );
    }

    const security =
      securityEnforcementChain.enforce({
        context: request.securityContext,
        capability: "EVIDENCE_READ",
        resource: "GET_RUNTIME",
      });

    if (!security.allowed) {
      throw new Error(
        security.reason,
      );
    }

    if (browserEvidenceProvider) {

      const snapshot =
        await browserEvidenceProvider.captureRuntime();

      return {
        available: true,
        ...snapshot,
        capability: "GET_RUNTIME",
        retrievedAt: new Date().toISOString(),
      };
    }

    const snapshot =
      new BrowserEvidenceRuntimeSource()
        .capture();

    return {
      available: true,
      ...snapshot,
    };

  },
);
  /*
   * ============================================================
   * FILE EVIDENCE RETRIEVAL
   *
   * Council → Bí Cảnh → GET_FILE_EVIDENCE
   *       ↓
   * CouncilBicanhEvidenceRetrievalService
   *       ↓
   * CouncilBicanhEvidenceFileProvider
   * ============================================================
   */

  queryBus.registerAsync(
    "GET_FILE_EVIDENCE",
    async (payload) => {

      const request =
  payload as {
    requester:
      string;

    resource:
      string;

    securityContext:
      import("../../security/context/SecurityContextTypes")
        .SecurityContext;
  };


      return await evidenceRetrievalService
        .retrieve(request);

    },
  );

  //
  // File Evidence Retrieval
  //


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

  queryBus.registerAsync(
  "GET_EVIDENCE_BUNDLE",
  async (payload) => {
     console.log(
      "ENTER GET_EVIDENCE_BUNDLE HANDLER",
      payload,
    );

    if (
      payload === null ||
      payload === undefined
    ) {

      throw new Error(
        "GET_EVIDENCE_BUNDLE requires request-scoped SecurityContext",
      );

    }
console.log(
  "AFTER REGISTER GET_EVIDENCE_BUNDLE",
  queryBus.listQueries(),
);

    const request =
      payload as CouncilBicanhEvidenceBundleRequest;


    if (
      !request.securityContext
    ) {

      throw new Error(
        "GET_EVIDENCE_BUNDLE requires request-scoped SecurityContext",
      );

    }


    return new CouncilBicanhEvidenceBundleInvocation(
      realityProofVerificationProvider ?? undefined,
    )
      .invoke(
        request,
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

    if (
      payload === null ||
      payload === undefined
    ) {

      throw new Error(
        "GET_BICANH_REALITY_ASSESSMENT requires request-scoped SecurityContext",
      );

    }


    const request =
      payload as {
        requester:
          string;

        checkpoint:
          string;

        resource?:
          string;

        realityInspection?:
          import("../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport")
            .RealityInspectionReport | null;

        securityContext:
          import("../../security/context/SecurityContextTypes")
            .SecurityContext;
      };


    return new CouncilBicanhRealityAssessmentInvocation()
      .invoke(request);

  },
);
  queryBus.register(
  "INSPECT_REALITY",
  async (payload) => {

    const request =
      payload as {
        requester:
          string;

        workId:
          string;

        question:
          string;

        securityContext:
          import("../../security/context/SecurityContextTypes")
            .SecurityContext;
      };


    if (
      !request.securityContext
    ) {

      throw new Error(
        "INSPECT_REALITY requires request-scoped SecurityContext",
      );

    }


    return await councilBicanhRealityInspectionInvocation
      .invoke(request);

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

    if (
      payload === null ||
      payload === undefined
    ) {

      throw new Error(
        "GET_EVIDENCE_MANIFEST requires request-scoped SecurityContext",
      );

    }


    const request =
      payload as {
        requester:
          string;

        checkpoint?:
          string;

        resource?:
          string;

        realityInspection?:
          import("../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport")
            .RealityInspectionReport | null;

        securityContext:
          import("../../security/context/SecurityContextTypes")
            .SecurityContext;
      };


    if (
      !request.securityContext
    ) {

      throw new Error(
        "GET_EVIDENCE_MANIFEST requires request-scoped SecurityContext",
      );

    }


    return await new CouncilBicanhEvidenceManifestInvocation()
      .invoke({

        requester:
          request.requester,

        checkpoint:
          request.checkpoint ??
          "LIVE",

        resource:
          request.resource,

        securityContext:
          request.securityContext,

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

    securityContext:
      import("../../security/context/SecurityContextTypes")
        .SecurityContext;
  };

    if (
      !request.securityContext
    ) {

      throw new Error(
        "GET_COUNCIL_WORKING_MEMORY requires request-scoped SecurityContext",
      );

    }


    const security =
      securityEnforcementChain.enforce({

        context:
          request.securityContext,

        capability:
          "MEMORY_READ",

        resource:
          "council.working-memory",

      });


    if (
      !security.allowed
    ) {

      throw new Error(
        security.reason,
      );

    }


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

  queryBus.registerAsync(
  "GET_BICANH_EVIDENCE_DECISION_CONTEXT",
  (payload) => {

    if (
      payload === null ||
      payload === undefined
    ) {

      throw new Error(
        "GET_BICANH_EVIDENCE_DECISION_CONTEXT requires request-scoped SecurityContext",
      );

    }


    const request =
      payload as {

        requester:
          string;

        checkpoint:
          string;

        question:
          string;

        resource?:
          string;

        realityInspection?:
          import("../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport")
            .RealityInspectionReport | null;

        securityContext:
          import("../../security/context/SecurityContextTypes")
            .SecurityContext;

      };


    return new CouncilBicanhEvidenceDecisionContextInvocation()
      .invoke(request);

  },
);

/*
 * ============================================================
 * KNOWLEDGE DECISION CONTEXT
 *
 * MCK-BI-CANH-CONSULTATION-016.5
 *
 * Council
 *       ↓
 * Knowledge Decision Context Invocation
 *       ↓
 * governed knowledge query
 *       ↓
 * Knowledge Graph
 *       ↓
 * Council Knowledge Decision Context
 *
 * Projection only.
 * Does NOT manufacture a Council decision.
 * decisionReady remains false.
 * ============================================================
 */

queryBus.register(
  "GET_BICANH_KNOWLEDGE_DECISION_CONTEXT",
  (payload) => {

    if (
      payload === null ||
      payload === undefined
    ) {

      throw new Error(
        "GET_BICANH_KNOWLEDGE_DECISION_CONTEXT requires request-scoped SecurityContext",
      );

    }

    const request =
      payload as {

        requester:
          string;

        query:
          string;

        securityContext:
          import("../../security/context/SecurityContextTypes")
            .SecurityContext;

      };

    if (
      !request.securityContext
    ) {

      throw new Error(
        "GET_BICANH_KNOWLEDGE_DECISION_CONTEXT requires request-scoped SecurityContext",
      );

    }

    return councilKnowledgeDecisionContextInvocation
      .invoke({
        requester:
          request.requester,

        query:
          request.query,

        securityContext:
          request.securityContext,
      });

  },
);  //
  // Knowledge Decision Context Provenance
  //

  queryBus.registerAsync(
    "GET_BICANH_KNOWLEDGE_DECISION_CONTEXT_PROVENANCE",
    async (payload) => {

      if (
        payload === null ||
        payload === undefined
      ) {

        throw new Error(
          "GET_BICANH_KNOWLEDGE_DECISION_CONTEXT_PROVENANCE requires request-scoped SecurityContext",
        );

      }


      const request =
        payload as {

          requester:
            string;

          query:
            string;

          securityContext:
            import("../../security/context/SecurityContextTypes")
              .SecurityContext;

        };


      if (
        !request.securityContext
      ) {

        throw new Error(
          "GET_BICANH_KNOWLEDGE_DECISION_CONTEXT_PROVENANCE requires request-scoped SecurityContext",
        );

      }


      return await councilKnowledgeDecisionContextProvenanceInvocation
        .invoke({

          requester:
            request.requester,

          query:
            request.query,

          securityContext:
            request.securityContext,

        });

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
    {}
  ) as {
    requester:
      string;

    workId:
      string;

    question:
      string;

    checkpoint?:
      string;

    securityContext:
      import("../../security/context/SecurityContextTypes")
        .SecurityContext;
  };


    if (
      !request.securityContext
    ) {

      throw new Error(
        "GET_BICANH_EVIDENCE_DECISION_CONTEXT_PROVENANCE requires request-scoped SecurityContext",
      );

    }


    const security =
      securityEnforcementChain.enforce({

        context:
          request.securityContext,

        capability:
          "EVIDENCE_READ",

        resource:
          "bicanh.decision-context.provenance",

      });


    if (
      !security.allowed
    ) {

      throw new Error(
        security.reason,
      );

    }


    return await new CouncilBicanhEvidenceDecisionContextProvenanceInvocation()
      .invoke({

        requester:
          request.requester,

        checkpoint:
          request.checkpoint,

        question:
          request.question,

        securityContext:
          request.securityContext,

      });

  },
);
  /*
   * ============================================================
   * EXPLICIT COUNCIL DECISION REQUEST
   *
   * MCK-018.5
   *
   * Decision Context
   *       +
   * explicit requester / question / reason
   *       ↓
   * CouncilDecisionRequest
   *
   * Formation only.
   * Authorization / handoff belong to MCK-019.
   * ============================================================
   */

  queryBus.register(
    "REQUEST_COUNCIL_DECISION",
    (payload) => {

      if (
        payload === null ||
        payload === undefined
      ) {

        throw new Error(
          "REQUEST_COUNCIL_DECISION requires explicit request input",
        );

      }

      const request =
        payload as {
          requester:
            string;

          question:
            string;

          reason:
            string;

          decisionContext:
            import("../../council/work/CouncilDecisionContextContract")
              .CouncilDecisionContext;

          evidenceAuthority:
            import("../../bicanh/consultation/evidence/CouncilEvidenceAuthorityEvaluatorContract")
              .CouncilEvidenceAuthorityEvaluation;
        };

      return councilDecisionRequestFormation
        .form({
          requester:
            request.requester,

          question:
            request.question,

          reason:
            request.reason,

          decisionContext:
            request.decisionContext,

          evidenceAuthority:
            request.evidenceAuthority,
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
        resource?: string;
        securityContext: SecurityContext;
      };

    if (!request.securityContext) {
      throw new Error(
        "GET_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY requires request-scoped SecurityContext",
      );
    }

    return await councilDecisionContextWorkingMemoryInvocation
      .invoke({
        requester:
          request.requester,

        checkpoint:
          request.checkpoint,

        question:
          request.question,

        resource:
          request.resource,

        securityContext:
          request.securityContext,
      });
  },
);
/*
 * ============================================================
 * AUTHORIZED COUNCIL DECISION HANDOFF
 *
 * MCK-019
 *
 * Explicit CouncilDecisionRequest
 *       +
 * DecisionContext
 *       +
 * EvidenceAuthority
 *       +
 * SecurityContext
 *       ↓
 * CouncilDecisionAuthorization
 *       ↓
 * CouncilAuthorizedDecisionHandoff
 *
 * Production integration only.
 * No execution / command / status creation.
 * ============================================================
 */

queryBus.register(
  "AUTHORIZE_COUNCIL_DECISION",
  (payload) => {

    if (
      payload === null ||
      payload === undefined
    ) {
      throw new Error(
        "AUTHORIZE_COUNCIL_DECISION requires explicit request input",
      );
    }

    const request =
      payload as {
        requester: string;
        question: string;
        reason: string;
        decisionContext:
          import("../../council/work/CouncilDecisionContextContract")
            .CouncilDecisionContext;
        evidenceAuthority:
          import("../../bicanh/consultation/evidence/CouncilEvidenceAuthorityEvaluatorContract")
            .CouncilEvidenceAuthorityEvaluation;
        securityContext:
          import("../../security/context/SecurityContextTypes")
            .SecurityContext;
      };

    return councilAuthorizedDecisionInvocation
      .invoke({
        decisionRequest: {
          requester:
            request.requester,

          question:
            request.question,

          reason:
            request.reason,
        },

        decisionContext:
          request.decisionContext,

        evidenceAuthority:
          request.evidenceAuthority,

        securityContext:
          request.securityContext,
      });
  },
);
queryBus.register(
  "CONSUME_COUNCIL_DECISION_HANDOFF",
  (payload) => {

    if (
      payload === null ||
      payload === undefined
    ) {
      throw new Error(
        "CONSUME_COUNCIL_DECISION_HANDOFF requires handoff",
      );
    }

    const request =
      payload as {
        handoff:
          CouncilAuthorizedDecisionHandoff;

        answer:
          string;
      };

    return councilDecisionExecution.execute({
      handoff:
        request.handoff,

      answer:
        request.answer,
    });

  },
);
  /*
   * ============================================================
   * DECISION CONTEXT WORKING MEMORY RECALL
   *
   * Council can recall previously remembered decision contexts
   * without executing evidence acquisition again.
   * ============================================================
   */

  queryBus.register(
  "GET_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY_RECALL",
  (payload) => {

    const request =
      (
        payload ??
        {}
      ) as {
        checkpoint?:
          string;

        securityContext:
          import("../../security/context/SecurityContextTypes")
            .SecurityContext;
      };


    if (
      !request.securityContext
    ) {

      throw new Error(
        "GET_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY_RECALL requires request-scoped SecurityContext",
      );

    }


    const security =
      securityEnforcementChain.enforce({

        context:
          request.securityContext,

        capability:
          "MEMORY_READ",

        resource:
          "bicanh.decision-context.working-memory",

      });


    if (
      !security.allowed
    ) {

      throw new Error(
        security.reason,
      );

    }


    return councilDecisionContextWorkingMemoryInvocation
      .recall(
        request.checkpoint,
      );

  },
);


  queryBus.registerAsync(
    "GET_BICANH_AUTONOMOUS_EVIDENCE_WORK",
    async (payload) => {

      const request =
  payload as {
    workId:
      string;

    objective:
      string;

    requester:
      string;

    checkpoint:
      string;

    question:
      string;

    resource?:
          string;

        realityInspection?:
          import("../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport")
            .RealityInspectionReport | null;

        securityContext:
      import("../../security/context/SecurityContextTypes")
        .SecurityContext;
  };


      return await councilAutonomousEvidenceWorkInvocation
        .invoke(request);

    },
  );


  queryBus.registerAsync(
    "GET_BICANH_DAILY_WORK",
    async (payload) => {

      const request =
  payload as {
    requester:
      string;

    workId:
      string;

    objective:
      string;

    question:
      string;

    checkpoint:
      string;

    resource?:
          string;

        realityInspection?:
          import("../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport")
            .RealityInspectionReport | null;

        securityContext:
      import("../../security/context/SecurityContextTypes")
        .SecurityContext;
  };


      return await councilDailyWorkInvocation
        .invoke(request);

    },
  );


queryBus.registerAsync(
  "GET_BICANH_COUNCIL_WORK",
  async (payload) => {
    const request =
      payload as {
        requester: string;
        workId: string;
        objective: string;
        question: string;
        checkpoint: string;
        resource?: string;
        maxIterations?: number;

        securityContext:
          import("../../security/context/SecurityContextTypes")
            .SecurityContext;
      };


    if (!request.securityContext) {

      throw new Error(
        "GET_BICANH_COUNCIL_WORK requires request-scoped SecurityContext",
      );

    }


    const integrity =
      securityContextIntegrityGate.check(
        request.securityContext,
      );


    if (!integrity.allowed) {

      throw new Error(
        integrity.reason,
      );

    }


    return await councilWorkLoop.invoke(request);

  },
);

  queryBus.registerAsync(
    "GET_BICANH_AUTONOMOUS_EVIDENCE_WORK_PROVENANCE",
    async (payload) => {

      return await councilBicanhAutonomousEvidenceWorkProvenanceInvocation
        .invoke(
          payload as {
            workId: string;
            objective: string;
            requester: string;
            checkpoint: string;
            question: string;
            resource?:
          string;

        realityInspection?:
          import("../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport")
            .RealityInspectionReport | null;

        securityContext:
              SecurityContext;
          },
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

  councilConsultationChannelRuntime.start(
  new BrowserCouncilBicanhCodeEvidenceProvider(),
);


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



