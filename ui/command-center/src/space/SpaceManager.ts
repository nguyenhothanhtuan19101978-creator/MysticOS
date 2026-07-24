import type { Space } from "./Space";


export class SpaceManager {

    private spaces: Space[] = [];


    createSpace(
        id: string,
        name: string,
        type: string
    ): Space {


        const space: Space = {

            id,

            name,

            type,

            objects: []

        };


        this.spaces.push(space);


        return space;

    }


    getSpace(id:string): Space | undefined {

        return this.spaces.find(
            space => space.id === id
        );

    }


    getAllSpaces(): Space[] {

        return this.spaces;

    }

}