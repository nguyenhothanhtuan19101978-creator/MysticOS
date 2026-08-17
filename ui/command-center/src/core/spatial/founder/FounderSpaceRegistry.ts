import type {
    FounderSpacePlacementContract
}
from "./FounderSpacePlacementContract";


export class FounderSpaceRegistry {


    private placements:
    FounderSpacePlacementContract[] = [];


    register(
        placement:FounderSpacePlacementContract
    ){

        this.placements.push(
            placement
        );

    }


    find(
        id:string
    ){

        return this.placements.find(
            item =>
                item.id === id
        );

    }


    all(){

        return this.placements;

    }

}
