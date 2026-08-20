export interface FounderSpatialRegistryContract {

    register(
        id:string,
        placement:unknown
    ):void;

    resolve(
        id:string
    ):unknown;

    getFounderPlacement(
        id:string
    ):unknown;
}


export class FounderSpatialRegistry
implements FounderSpatialRegistryContract {

    private placements =
        new Map<string, unknown>();


    register(
        id:string,
        placement:unknown
    ){
        this.placements.set(
            id,
            placement
        );
    }


    resolve(
        id:string
    ){
        return this.placements.get(id);
    }


    getFounderPlacement(
        id:string
    ){
        return this.resolve(id);
    }

}
