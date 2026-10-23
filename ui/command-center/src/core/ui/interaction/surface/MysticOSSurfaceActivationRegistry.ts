import type {
    MysticOSSurfaceActivationContract,
    MysticOSSurfaceId
}
from "./MysticOSSurfaceActivationContract";


export class MysticOSSurfaceActivationRegistry
implements MysticOSSurfaceActivationContract {


    private surfaces =
        new Set<MysticOSSurfaceId>();



    activate(
        surface:MysticOSSurfaceId
    ){

        this.surfaces.add(surface);

    }



    deactivate(
        surface:MysticOSSurfaceId
    ){

        this.surfaces.delete(surface);

    }



    isActive(
        surface:MysticOSSurfaceId
    ){

        return this.surfaces.has(surface);

    }



    snapshot(){

        return [
            ...this.surfaces
        ];

    }


}
