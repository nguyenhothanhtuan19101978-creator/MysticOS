import { SchedulePatternDiscoveryEngine }
from "../SchedulePatternDiscoveryEngine";


export function SchedulePatternDiscoveryEngineTest(){


const engine =
new SchedulePatternDiscoveryEngine();


const result =
engine.discover({

comparisons:[]

});


if(
result.length !== 0
){

throw new Error(
"Pattern discovery failed"
);

}


return
"Schedule Pattern Discovery PASS";


}
