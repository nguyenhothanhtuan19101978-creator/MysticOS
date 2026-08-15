import type { OperationalExecutionFeedbackSignal }
from "./OperationalExecutionFeedbackSignal";


import { ExecutionLearningRepository }
from "./ExecutionLearningRepository";


export class OperationalExecutionLearningEngine {


constructor(

private repository:
ExecutionLearningRepository

){}



learn(

signal:
OperationalExecutionFeedbackSignal

){

this.repository.save(signal);


return signal;

}


}
