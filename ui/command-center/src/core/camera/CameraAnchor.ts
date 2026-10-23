// src/core/camera/CameraAnchor.ts


export interface CameraAnchor {


    id:string;


    worldId:string;


    position:{


        x:number;

        y:number;

        z:number;


    };


    target:{


        x:number;

        y:number;

        z:number;


    };


}