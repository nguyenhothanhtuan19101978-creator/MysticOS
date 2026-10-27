/**
 * MysticOS Constitution Proposal Command
 *
 * MXA-AUTO-002.B.7
 */


import {
    ConstitutionProposalGenerator
}
from "./constitution/ConstitutionProposalGenerator";


import {
    ConstitutionApprovalConnector
}
from "./constitution/ConstitutionApprovalConnector";


const lesson = {


    lessons:
    [
        "Evidence before recommendation"
    ],


    improvementTargets:
    [
        "Improve memory integration"
    ]

};



const proposal =

    new ConstitutionProposalGenerator()
        .generate(
            lesson
        );


const request =

    new ConstitutionApprovalConnector()
        .submit(
            proposal
        );



console.log(
    "📜 Constitution Proposal Queue"
);


console.log(

JSON.stringify(

{

proposal,

founderDecisionRequest:
    request

},

null,

2

)

);
