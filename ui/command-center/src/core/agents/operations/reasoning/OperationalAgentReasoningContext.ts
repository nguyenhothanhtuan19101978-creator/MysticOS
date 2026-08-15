import type {
OperationalReasoningSignal
}
from "./OperationalReasoningSignal";


export interface OperationalAgentReasoningContext {


agentId:string;


capabilities:string[];


memorySource:string;


signals:
OperationalReasoningSignal[];


createdAt:string;


}

