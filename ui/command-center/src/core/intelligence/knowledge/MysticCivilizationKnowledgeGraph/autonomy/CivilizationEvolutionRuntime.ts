import {
AutonomousLoopController
} from "./AutonomousLoopController";


export class CivilizationEvolutionRuntime {


private controller =
new AutonomousLoopController();



run(
observation:any
){

const analysis =
this.controller.observe(
observation
);


const decision =
this.controller.decide(
analysis
);


return {

analysis,

decision

};


}


}
