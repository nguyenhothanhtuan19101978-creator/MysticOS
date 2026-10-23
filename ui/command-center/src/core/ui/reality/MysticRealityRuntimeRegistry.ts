// src/core/ui/reality/MysticRealityRuntimeRegistry.ts


import type {
    MysticRealityObservationContract
} from "./MysticRealityObservationContract";



export class MysticRealityRuntimeRegistry {


    private currentReality:

        MysticRealityObservationContract | null = null;



    register(

        reality:

            MysticRealityObservationContract

    ){

        this.currentReality = reality;

    }




    getCurrentReality(){


        return this.currentReality;


    }




    clear(){


        this.currentReality = null;


    }


}