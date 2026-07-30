/**
 * MysticOS Constitution Impact Command
 *
 * MXA-AUTO-002.B.8
 */


import {
    ConstitutionImpactAnalyzer
}
from "./constitution/ConstitutionImpactAnalyzer";


import {
    ConstitutionImpactReport
}
from "./constitution/ConstitutionImpactReport";


const proposal = {


    id:
        "CONST-PROPOSAL-DEMO",


    title:
        "Operational Improvement Proposal",


    improvement:
        "Improve memory integration"


};



const impact =

    new ConstitutionImpactAnalyzer()
        .analyze(
            proposal
        );



console.log(
    "⚖️ Constitution Impact Analysis"
);



console.log(

JSON.stringify(

new ConstitutionImpactReport()
.generate(
    impact
),

null,

2

)

);
