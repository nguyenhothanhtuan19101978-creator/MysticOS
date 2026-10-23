import {
    LivingWorldIntegrationSurface
}
from "./LivingWorldIntegrationSurface";


export class LivingWorldPresenceBridge {


    private surface:
    LivingWorldIntegrationSurface;


    constructor(
        surface:
        LivingWorldIntegrationSurface
    ){

        this.surface = surface;

    }



    connect(){

        this.surface.subscribe(
            event=>{

                console.log(
                    "[TEMPLE PRESENCE]",
                    event.type
                );

            }
        );

    }


}