// src/core/bridge/StatusBridge.ts


import {
    KernelStatusProvider
} from "../status";



import type {
    KernelStatus
} from "../status";






export class StatusBridge {



    private provider:
        KernelStatusProvider;





    constructor(
        provider:KernelStatusProvider
    ){


        this.provider =
            provider;


    }







    getSystemStatus():

    KernelStatus {


        return this.provider.getStatus();


    }



}