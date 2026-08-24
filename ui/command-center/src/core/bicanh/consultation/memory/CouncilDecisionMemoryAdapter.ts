import type {
 CouncilChallengeResponse,
} from "../challenge/CouncilChallengeContract";


import type {
 CouncilDecisionMemoryRecord,
} from "./CouncilDecisionMemoryContract";



export class CouncilDecisionMemoryAdapter {


adapt(
 memberId:string,
 question:string,
 response:
 CouncilChallengeResponse,
):
CouncilDecisionMemoryRecord {


return {

id:
`decision-${Date.now()}`,


memberId,


question,


answer:
response.answer,


evidence:
response.evidence,


status:
response.status === "ANSWERED"
? "VERIFIED"
: "PROPOSED",


createdAt:
new Date()
.toISOString(),

};


}

}