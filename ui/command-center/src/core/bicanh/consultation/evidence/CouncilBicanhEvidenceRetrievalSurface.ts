import {
 CouncilBicanhEvidenceQueryService,
} from "../../../bicanh/evidence/retrieval/CouncilBicanhEvidenceQueryService";


import {
 DefaultCouncilEvidenceRetrievalMemoryStore,
} from "../memory/CouncilEvidenceRetrievalMemoryStore";


export class CouncilBicanhEvidenceRetrievalSurface {


private readonly queryService =
 new CouncilBicanhEvidenceQueryService();



private readonly memory =
 new DefaultCouncilEvidenceRetrievalMemoryStore();



retrieve(
 request:{
  requester:string;
  query:string;
 }
){


 const result =
 this.queryService.query(
  request,
 );


 this.memory.remember({

   kind:
    "COUNCIL_EVIDENCE_RETRIEVAL_MEMORY",


   query:
    request.query,


   resources:
    result.matches.map(
     item=>item.resource,
    ),


   evidenceCount:
    result.matches.length,


   capturedAt:
    result.retrievedAt,

 });



 return result;

}



history(){

 return this.memory.list();

}


}