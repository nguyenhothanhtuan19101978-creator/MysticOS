import { OperationalExecutionAdapter }
from "../OperationalExecutionAdapter";


export function OperationalExecutionAdapterTest(){


const adapter =
new OperationalExecutionAdapter();


const result =
adapter.adapt({

request:{


requestId:"execution-001",

governanceDecisionId:"governance-001",

planId:"plan-001",

status:"APPROVED"


}

});


if(
!result.commandId
){

throw new Error(
"Execution Adapter failed"
);

}


return
"Operational Execution Adapter PASS";


}
