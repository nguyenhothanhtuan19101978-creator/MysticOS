import {
 PlanningAdjustment
}
from "../model/PlanningAdjustment";


export class MemoryFeedbackService {


createAdjustment(

signal:any

):PlanningAdjustment {


return {

rule:
"CHECK_DRIVER_BEFORE_ASSIGNMENT",

source:
signal.type,

priority:
signal.score>70
?
"HIGH"
:
"NORMAL"


};


}


}

