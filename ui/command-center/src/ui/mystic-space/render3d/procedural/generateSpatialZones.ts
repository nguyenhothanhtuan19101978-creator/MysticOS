import type {

ProceduralEnvironmentState

} from "../contracts/ProceduralEnvironmentState";



export function generateSpatialZones(

state:ProceduralEnvironmentState

){


return state.zones.map(

(zone,index)=>(


{


id:zone,


position:[

index*5,

0,

index*3

]


}


)


);


}

