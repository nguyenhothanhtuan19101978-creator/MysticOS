// src/core/ui/reality/MysticRealityObservationPublisher.ts


import {
    MysticRealityObservationBus
} from "./MysticRealityObservationBus";


import {
    MysticRealitySnapshotProvider
} from "./MysticRealitySnapshotProvider";



export class MysticRealityObservationPublisher {


    private readonly provider:
        MysticRealitySnapshotProvider;


    private readonly bus:
        MysticRealityObservationBus;



    constructor(

        provider:
            MysticRealitySnapshotProvider,


        bus:
            MysticRealityObservationBus

    ){


        this.provider = provider;


        this.bus = bus;


    }




    publishSnapshot(){


        const snapshot =

            this.provider.getRealitySnapshot();



        this.bus.publish(

            snapshot

        );



        return snapshot;


    }


}