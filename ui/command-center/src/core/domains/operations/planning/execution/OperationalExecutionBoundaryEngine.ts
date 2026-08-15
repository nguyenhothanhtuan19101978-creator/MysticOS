import type { ExecutionBoundaryContext }
from "./ExecutionBoundaryContext";


import type { OperationalExecutionRequest }
from "./OperationalExecutionRequest";


export class OperationalExecutionBoundaryEngine {


validate(
context:ExecutionBoundaryContext
):OperationalExecutionRequest {


if(
context.request.status==="APPROVED"
){

return context.request;

}


return {

...context.request,

status:"BLOCKED"

};


}


}
