// src/core/camera/CameraState.ts


export interface CameraState {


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


    active:boolean;


}