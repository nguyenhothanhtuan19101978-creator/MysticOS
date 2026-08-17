import {
InterfaceEvolutionEngine
}
from "../engine/InterfaceEvolutionEngine";


export class AutonomousInterfaceEvolutionRuntime {


private engine =
new InterfaceEvolutionEngine();



process(observation:string){


return this.engine.evolve(
observation
);


}


}
