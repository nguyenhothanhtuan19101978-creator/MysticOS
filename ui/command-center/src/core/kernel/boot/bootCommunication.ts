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

import {
  CouncilBicanhEvidenceRetrievalService,
} from "../../bicanh/evidence/retrieval/CouncilBicanhEvidenceRetrievalService";

import {
 CouncilBicanhEvidenceQueryService,
} from "../../bicanh/evidence/retrieval/CouncilBicanhEvidenceQueryService";

import {
  BicanhFileRetrievalAdapter,
} from "../../bicanh/evidence/retrieval/BicanhFileRetrievalAdapter";

import {
  CouncilBicanhFileContentRetrievalService,
} from "../../bicanh/evidence/retrieval/CouncilBicanhFileContentRetrievalService";

export async function bootCommunication(): Promise<void> {

const fileRetrieval =
  new BicanhFileRetrievalAdapter();

  const councilFileContentRetrieval =
  new CouncilBicanhFileContentRetrievalService();

  queryBus.register(
  "GET_FILE_CONTENT",
  (payload) => {

    return councilFileContentRetrieval.retrieve(
      payload as {
        requester:string;
        path:string;
      },
    );

  },
);


queryBus.register(
  "GET_FILE_CONTENT",
  (payload)=>{

    return fileRetrieval.retrieve(
      payload as {
        requester:string;
        path:string;
      },
    );

  },
);
    const evidenceRetrieval =
  new CouncilBicanhEvidenceRetrievalService();

const evidenceQueryService =
 new CouncilBicanhEvidenceQueryService();


queryBus.register(
 "QUERY_FILE_EVIDENCE",
 (payload)=>{

   return evidenceQueryService.query(
     payload as {
       requester:string;
       query:string;
     },
   );

 },
);

  const councilEvidenceRetrieval =
  new CouncilBicanhEvidenceRetrievalService();


queryBus.register(
  "GET_FILE_EVIDENCE",
  (payload) => {

    return councilEvidenceRetrieval.retrieve(
      payload as {
        requester: string;
        resource: string;
      },
    );

  },
);
queryBus.register(
  "GET_FILE_EVIDENCE",
  (payload) => {

    return evidenceRetrieval.retrieve(
      payload as {
        requester: string;
        resource: string;
      },
    );

  },
);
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
      const request =
        payload as CouncilBicanhEvidenceBundleRequest;

      return new CouncilBicanhEvidenceBundleInvocation()
        .invoke(request);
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
      return new CouncilBicanhEvidenceManifestInvocation().invoke({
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