import {

getScreenBaseline

}
from "../baseline/ScreenBaseline";


import {

RealityRegressionGuard

}
from "../guard/RealityRegressionGuard";


export class ScreenRealityLockRuntime {


private baseline =
getScreenBaseline();


private guard =
new RealityRegressionGuard();



lock(){


return {


baseline:
this.baseline,


locked:true


};


}



verify(current: { layers: unknown }){


return this.guard.compare(

current,

this.baseline

);


}


}

