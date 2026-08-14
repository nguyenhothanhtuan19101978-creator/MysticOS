import {
 FeedbackSignal
}
from "../model/FeedbackSignal";


export class OperationalFeedbackEngine {


analyze(

record:any

):FeedbackSignal {


let score=0;


if(record.consecutiveDays>20){

score+=50;

}


if(record.exceptionCount>2){

score+=40;

}


return {

entityId:record.driverId,

type:"DRIVER_ASSIGNMENT_RISK",

score,

reason:
"Operational history feedback"

};


}


}

