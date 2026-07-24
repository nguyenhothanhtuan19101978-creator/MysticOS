import type { World } from "./World";


export class WorldManager {

    private worlds: World[] = [];


    createWorld(
        id:string,
        name:string
    ):World {


        const world:World = {

            id,

            name,

            description:
            "MysticOS Digital Universe",

            spaces:[],

            status:"ACTIVE",

            createdAt:new Date()

        };


        this.worlds.push(world);


        return world;

    }


    addSpaceToWorld(
        worldId:string,
        spaceId:string
    ){


        const world =
        this.worlds.find(
            w => w.id === worldId
        );


        if(world){

            world.spaces.push(spaceId);

        }


    }



    getWorlds(){

        return this.worlds;

    }

}