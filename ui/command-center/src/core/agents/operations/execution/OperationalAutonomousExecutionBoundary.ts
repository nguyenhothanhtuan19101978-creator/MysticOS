import type {
OperationalExecutionGate
}
from "./OperationalExecutionGate";


export class OperationalAutonomousExecutionBoundary {


evaluate(

gate:OperationalExecutionGate

):

string {


if(

gate.authorizationPassed
&&
gate.governancePassed

){

return "EXECUTE";


}


return "BLOCK";


}


}

