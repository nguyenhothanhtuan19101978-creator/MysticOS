
import {
TempleOptimizationEngine
}
from "./TempleOptimizationEngine";


import {
TempleSelfImprovementEngine
}
from "./TempleSelfImprovementEngine";


export class TempleSelfOptimizationController {



private optimizer:
TempleOptimizationEngine;


private improver:
TempleSelfImprovementEngine;



constructor(){


this.optimizer =
new TempleOptimizationEngine();


this.improver =
new TempleSelfImprovementEngine();


}



optimize(
metric:any,
target:any
){


return {


analysis:
this.optimizer.analyze(
metric,
target
),


proposal:
this.improver.generate(
"SELF_OPTIMIZE"
)


};


}


}

