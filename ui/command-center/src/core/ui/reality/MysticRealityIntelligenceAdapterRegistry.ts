// src/core/ui/reality/MysticRealityIntelligenceAdapterRegistry.ts


import type {
    MysticRealityIntelligenceAdapterContract
} from "./MysticRealityIntelligenceAdapterContract";



export class MysticRealityIntelligenceAdapterRegistry {



    private adapters:

        MysticRealityIntelligenceAdapterContract[] = [];



    register(

        adapter:

            MysticRealityIntelligenceAdapterContract

    ){

        this.adapters.push(

            adapter

        );

    }



    list(){

        return [

            ...this.adapters

        ];

    }



    connected(){

        return this.adapters.filter(

            adapter =>

                adapter.connected

        );

    }


}