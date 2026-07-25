// src/core/services/ServiceContainer.ts


import type {
    Kernel
}
from "../kernel/Kernel";


import {
    RuntimeService
}
from "./RuntimeService";


import {
    WorldService
}
from "./WorldService";


import {
    NavigationService
}
from "./NavigationService";



export class ServiceContainer {


    runtimeService: RuntimeService;


    worldService: WorldService;


    navigationService: NavigationService;



    constructor(
        kernel: Kernel
    ){


        this.runtimeService =

            new RuntimeService(
                kernel
            );


        this.worldService =

            new WorldService();



        this.navigationService =

            new NavigationService(
                this.worldService
            );


    }


}



export function createServices(
    kernel:Kernel
){

    return new ServiceContainer(
        kernel
    );

}