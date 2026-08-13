export type RealityEntityType =

    | "temple"
    | "presence"
    | "intelligence"
    | "civilization";



export interface RealityEntityMeshBinding {


entityId:string;


entityType:RealityEntityType;


position:[

number,

number,

number

];


scale:number;


}
