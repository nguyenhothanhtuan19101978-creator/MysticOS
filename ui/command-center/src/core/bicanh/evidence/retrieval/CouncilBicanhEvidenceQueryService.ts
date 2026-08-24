import {
  CouncilBicanhEvidenceQueryResolver,
} from "./CouncilBicanhEvidenceQueryResolver";


import type {
  CouncilBicanhEvidenceQueryRequest,
  CouncilBicanhEvidenceQueryResponse,
} from "./CouncilBicanhEvidenceQueryContract";


export class CouncilBicanhEvidenceQueryService {


private readonly resolver =
 new CouncilBicanhEvidenceQueryResolver();



query(
 request:
 CouncilBicanhEvidenceQueryRequest,
):
 CouncilBicanhEvidenceQueryResponse {


 const matches =
 this.resolver.resolve(
   request.query,
 );



 return {

  source:
   "BICANH",


  capability:
   "QUERY_FILE_EVIDENCE",


  available:
   matches.length > 0,


  query:
   request.query,


  matches,


  retrievedAt:
   new Date()
   .toISOString(),

 };


}


}