// src/core/spawn/SpawnService.ts


import {
    spawnManager
}
from "./SpawnManager";



export class SpawnService {



spawn(
    worldId:string
){



const point =

spawnManager
.findByWorld(
    worldId
);



if(!point){


    console.warn(
        "Spawn point missing:",
        worldId
    );


    return null;

}




return {


    worldId,


    spawnPointId:
    point.id,


    position:
    point.position



};



}



}



export const spawnService =

new SpawnService();