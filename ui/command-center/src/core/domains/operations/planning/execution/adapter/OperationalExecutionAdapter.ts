import type { ExecutionAdapterContext }
from "./ExecutionAdapterContext";


import type { OperationalExecutionCommand }
from "./OperationalExecutionCommand";


export class OperationalExecutionAdapter {


adapt(

context:
ExecutionAdapterContext

):OperationalExecutionCommand {


return {


commandId:
"command-"+context.request.requestId,


requestId:
context.request.requestId,


action:
"OPERATIONAL_PLAN_EXECUTION",


payload:{},


governanceReference:
context.request.governanceDecisionId


};


}


}
