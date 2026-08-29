import {
describe,
expect,
it,
}
from "vitest";


import {
CouncilChallengeProtocol,
}
from "../CouncilChallengeProtocol";



describe(
"Council Challenge Protocol",
()=>{


it(
"answers council challenge with evidence",
async ()=>{


const protocol =
new CouncilChallengeProtocol();



const response =
await protocol.challenge({

memberId:
"COUNCIL_MEMBER_A",


question:
"Evidence nằm ở đâu?",


type:
"EVIDENCE",

});



expect(
response.status
)
.toBe(
"ANSWERED"
);



expect(
response.evidence.length
)
.toBeGreaterThan(0);



});



});
