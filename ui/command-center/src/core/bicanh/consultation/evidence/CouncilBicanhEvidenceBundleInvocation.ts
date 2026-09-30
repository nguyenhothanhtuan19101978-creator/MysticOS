import {
  queryBus,
} from "../../../communication";


import type {
  CouncilBicanhEvidenceContentResponse,
} from "./CouncilBicanhEvidenceContentContract";


import type {
  CouncilBicanhEvidenceRuntimeResponse,
} from "./CouncilBicanhEvidenceRuntimeContract";


import type {
  CouncilBicanhEvidenceBundle,
  CouncilBicanhEvidenceBundleInvocation as InvocationContract,
  CouncilBicanhEvidenceBundleRequest,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";


import {
  CouncilBicanhEvidenceBundleAssembler,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleAssembler";


import type {
  CouncilBicanhEvidenceRetrievalResponse,
} from "../../evidence/retrieval/CouncilBicanhEvidenceRetrievalContract";


export class CouncilBicanhEvidenceBundleInvocation
  implements InvocationContract {


  private readonly assembler =
    new CouncilBicanhEvidenceBundleAssembler();



  async invoke(
    request:
      CouncilBicanhEvidenceBundleRequest,
  ):
    Promise<CouncilBicanhEvidenceBundle> {


    console.log(
      "=== ENTER EVIDENCE BUNDLE INVOCATION ===",
      JSON.stringify(
        {
          requester:
            request.requester,

          resource:
            request.resource,

          checkpoint:
            request.checkpoint,
        },
        null,
        2,
      ),
    );


    if (!request.resource) {

      throw new Error(
        "Council Evidence Bundle requires an evidence resource",
      );

    }



    const content =
      await queryBus.executeAsync<CouncilBicanhEvidenceContentResponse>(
        {
          name:
            "GET_CONTENT",

          payload:
          {
            requester:
              request.requester,

            securityContext:
              request.securityContext,
          },
        },
      );



    const runtime =
      await queryBus.executeAsync<CouncilBicanhEvidenceRuntimeResponse>(
        {
          name:
            "GET_RUNTIME",

          payload:
          {
            requester:
              request.requester,

            securityContext:
              request.securityContext,
          },
        },
      );



    const fileEvidence =
      await queryBus.executeAsync<CouncilBicanhEvidenceRetrievalResponse>(
        {
          name:
            "GET_FILE_EVIDENCE",

          payload:
          {
            requester:
              request.requester,

            resource:
              request.resource,

            securityContext:
              request.securityContext,
          },
        },
      );



    console.log(
      "=== EVIDENCE BUNDLE COMPONENT DIAGNOSTIC ===",
      JSON.stringify(
        {
          requester:
            request.requester,

          checkpoint:
            request.checkpoint,

          resource:
            request.resource,


          content:
          {
            available:
              content?.available,
          },


          runtime:
          {
            available:
              runtime?.available,
          },


          fileEvidence:
          {
            available:
              fileEvidence?.available,

            resource:
              fileEvidence?.evidence?.resource,
          },

        },
        null,
        2,
      ),
    );



    if (
      content === null
    ) {

      throw new Error(
        "Council Evidence Bundle requires GET_CONTENT evidence",
      );

    }



    if (
      runtime === null
    ) {

      throw new Error(
        "Council Evidence Bundle requires GET_RUNTIME evidence",
      );

    }



    if (
      fileEvidence === null
    ) {

      throw new Error(
        "Council Evidence Bundle requires GET_FILE_EVIDENCE evidence",
      );

    }



    return this.assembler.assemble(
      request,
      content,
      runtime,
      fileEvidence,
    );

  }

}