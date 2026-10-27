/**
 * MysticOS Constitution Approval Command
 *
 * MXA-AUTO-002.B.9
 */


import {
    ConstitutionApprovalWorkflow
}
from "./constitution/ConstitutionApprovalWorkflow";


import {
    ConstitutionEvolutionRecord
}
from "./constitution/ConstitutionEvolutionRecord";


const proposal = {


    id:
        "CONST-PROPOSAL-DEMO"


};


const impact = {


    impactLevel:
        "MEDIUM"

};



const workflow =
    new ConstitutionApprovalWorkflow();



const pending =
    workflow.submit(
        proposal,
        impact
    );



const approved =
    workflow.approve(
        pending
    );



console.log(
    "👑 Constitution Approval Workflow"
);



console.log(

JSON.stringify(

{

approval:
    approved,


audit:
new ConstitutionEvolutionRecord()
.create(
    approved
)

},

null,

2

)

);
