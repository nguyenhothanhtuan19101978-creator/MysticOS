// src/core/ui/reality/MysticRealityObservationContract.ts


export interface MysticRealityObservationContract {


    /**
     * Unique runtime identity
     */
    realityId: string;



    /**
     * Current reality state snapshot
     */
    state: {


        canvas:

            | "active"

            | "inactive";



        layers: string[];


    };



    /**
     * Observation timestamp
     */
    timestamp: number;


}