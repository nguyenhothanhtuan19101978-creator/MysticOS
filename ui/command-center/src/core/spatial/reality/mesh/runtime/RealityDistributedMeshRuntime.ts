import type {
RealityMeshNodeSignal
}
from "../RealityMeshNodeSignal";


export class RealityDistributedMeshRuntime {


private nodes:
RealityMeshNodeSignal[]=[];


register(
signal:RealityMeshNodeSignal
){

this.nodes.push(signal);

}



evaluate(
civilizationId:string
){


const active =
this.nodes.filter(
n=>n.civilizationId===civilizationId
);



return {


civilizationId,


nodeCount:
active.length,


meshScore:
active.length
?
active.reduce(
(a,b)=>
a+b.intelligence+b.availability,
0
)/(active.length*2)
:
0,


timestamp:
Date.now()


};


}

}
