import type { RealityLiveEvidence } from "../contracts/RealityLiveEvidence";


import {
MysticRealityRepairRuntime
}
from "../../runtime/MysticRealityRepairRuntime";



export class MysticEyesRepairBridge {


repair =
new MysticRealityRepairRuntime();



process(

evidence:RealityLiveEvidence

){


return this.repair.execute(

evidence

);


}


}

