import type {
MysticOSRendererEvolutionStateContract
}
from "./MysticOSRendererEvolutionStateContract";


export class MysticOSRendererEvolutionRuntime {



private states =
new Map<
string,
MysticOSRendererEvolutionStateContract
>();



register(
state:MysticOSRendererEvolutionStateContract
){

this.states.set(
state.rendererId,
state
);

}



evolve(
rendererId:string,
capability:string
){

const renderer =
this.states.get(
rendererId
);


if(!renderer)
return;


renderer.version += 1;


renderer.capability.push(
capability
);


renderer.state =
"evolved";


}



resolve(
rendererId:string
){

return this.states.get(
rendererId
);

}


}
