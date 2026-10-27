export type RealitySceneNodeType =

    | "root"
    | "temple"
    | "presence"
    | "intelligence"
    | "civilization";



export interface RealitySceneNode {

    id:string;

    type:RealitySceneNodeType;

    position:[
        number,
        number,
        number
    ];

    children:RealitySceneNode[];

}
