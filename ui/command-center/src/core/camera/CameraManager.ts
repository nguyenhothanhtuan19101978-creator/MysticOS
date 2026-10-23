// src/core/camera/CameraManager.ts


import type {
    CameraAnchor
}
from "./CameraAnchor";



class CameraManager {



private anchors:

Map<string,CameraAnchor>

=
new Map();





register(
    anchor:CameraAnchor
){

    this.anchors.set(
        anchor.id,
        anchor
    );

}





get(
    id:string
){

    return this.anchors.get(
        id
    );

}





findByWorld(
    worldId:string
){

    return [

        ...this.anchors.values()

    ]
    .find(

        a =>
        a.worldId === worldId

    );

}



}



export const cameraManager =

new CameraManager();