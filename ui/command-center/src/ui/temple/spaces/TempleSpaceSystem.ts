import type {
    TempleSpaceContract
}
from "../contracts/TempleSpaceContract";


export class TempleSpaceSystem {


    private spaces:
        TempleSpaceContract[] = [];



    register(
        space:TempleSpaceContract
    ){

        this.spaces.push(space);

    }



    getSpaces(){

        return [
            ...this.spaces
        ];

    }



    find(
        id:string
    ){

        return this.spaces.find(
            space =>
                space.id === id
        );

    }

}