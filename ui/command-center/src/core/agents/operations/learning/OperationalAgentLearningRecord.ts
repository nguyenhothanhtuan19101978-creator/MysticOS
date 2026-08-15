import type {
OperationalLearningSignal
}
from "./OperationalLearningSignal";


export interface OperationalAgentLearningRecord {


id:string;


agentId:string;


signals:
OperationalLearningSignal[];


lastUpdated:string;


}

