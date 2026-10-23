// src/core/camera/CameraService.ts


import type { CameraAnchor } from "./CameraAnchor";
import {
    cameraManager
}
from "./CameraManager";

import {
    viewService
}
from "../view";


export class CameraService {



private current: CameraAnchor | null = null;




attach(
    worldId:string
){


    const anchor =

        cameraManager
        .findByWorld(
            worldId
        );



    if(!anchor){


        console.warn(
            "Camera anchor missing:",
            worldId
        );


        return null;

    }



    this.current = anchor;

viewService.activate();


viewService.move(

    anchor.position.x,

    anchor.position.y,

    anchor.position.z

);

    console.log(
        "🎥 Camera Attached:",
        anchor
    );



    return anchor;


}





getCurrent(){

    return this.current;

}





detach(){

    this.current = null;

}



}



export const cameraService =

new CameraService();