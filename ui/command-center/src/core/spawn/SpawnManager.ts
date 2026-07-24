// src/core/spawn/SpawnManager.ts


import type {
    SpawnPoint
}
from "./SpawnPoint";



class SpawnManager {



private points:
Map<string,SpawnPoint>
=
new Map();





register(
    point:SpawnPoint
){

    this.points.set(
        point.id,
        point
    );

}





get(
    id:string
){


    return this.points.get(
        id
    );


}





findByWorld(
    worldId:string
){


    return [

        ...this.points.values()

    ]
    .find(

        p =>
        p.worldId === worldId

    );


}



}



export const spawnManager =

new SpawnManager();