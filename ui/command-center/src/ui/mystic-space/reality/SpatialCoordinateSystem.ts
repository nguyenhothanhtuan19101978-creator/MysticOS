export interface SpatialVector3 {

    x:number;

    y:number;

    z:number;

}



export interface SpatialTransform {


    position:SpatialVector3;


    rotation:SpatialVector3;


    scale:number;


}



export const identityTransform:

SpatialTransform = {


position:{

    x:0,

    y:0,

    z:0

},


rotation:{

    x:0,

    y:0,

    z:0

},


scale:1


};
