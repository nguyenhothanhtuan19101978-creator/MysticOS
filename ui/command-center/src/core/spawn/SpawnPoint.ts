// src/core/spawn/SpawnPoint.ts


export interface SpawnPoint {


    id:string;


    worldId:string;


    position:{


        x:number;

        y:number;

        z:number;


    };


    rotation:{


        x:number;

        y:number;

        z:number;


    };


}