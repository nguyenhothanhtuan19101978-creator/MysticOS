import type {
MysticOSRealityTemporalStateContract
}
from "./MysticOSRealityTemporalStateContract";


export class MysticOSRealityTemporalMemoryRuntime {



private timeline =
new Map<
string,
MysticOSRealityTemporalStateContract[]
>();



record(
state:MysticOSRealityTemporalStateContract
){

const history =
this.timeline.get(
state.realityId
)
??
[];


history.push(
state
);


this.timeline.set(
state.realityId,
history
);

}



history(
realityId:string
){

return this.timeline.get(
realityId
)
??
[];

}



latest(
realityId:string
){

const states =
this.history(realityId);


return states[
states.length - 1
];

}


}
