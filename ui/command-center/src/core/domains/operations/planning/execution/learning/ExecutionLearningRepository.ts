import type { OperationalExecutionFeedbackSignal }
from "./OperationalExecutionFeedbackSignal";


export class ExecutionLearningRepository {


private signals:
OperationalExecutionFeedbackSignal[]=[];



save(
signal:OperationalExecutionFeedbackSignal
){

this.signals.push(signal);

}



all(){

return this.signals;

}


}
