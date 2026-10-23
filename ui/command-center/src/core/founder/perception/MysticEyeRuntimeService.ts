import type { IService } from "../../kernel/types";

import {
    MysticEyeRuntimeObservationBridge
}
from "./bridge/MysticEyeRuntimeObservationBridge";


export class MysticEyeRuntimeService
implements IService {


    id = "mystic-eye";


    private bridge:
        MysticEyeRuntimeObservationBridge;


    private initialized =
        false;


    private started =
        false;



    constructor(){


        this.bridge =
            new MysticEyeRuntimeObservationBridge();

    }





    async initialize():
        Promise<void>{


        if(this.initialized){

            return;

        }


        console.log(
            "👁 Mystic Eye Runtime Service initializing..."
        );


        this.initialized = true;


    }





    async start():
        Promise<void>{


        if(this.started){

            return;

        }


        console.log(
            "👁 Mystic Eye Runtime Service ONLINE"
        );


        this.bridge.start();


        this.started = true;


    }





    async stop():
        Promise<void>{


        if(!this.started){

            return;

        }


        this.bridge.stop();


        this.started = false;


        console.log(
            "👁 Mystic Eye Runtime Service STOPPED"
        );


    }





    async dispose():
        Promise<void>{


        this.initialized = false;


    }


}
