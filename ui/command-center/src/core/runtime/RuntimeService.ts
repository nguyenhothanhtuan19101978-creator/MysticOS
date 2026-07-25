import {
    kernel
} from "../kernel";


export class RuntimeService {


    private active = false;



    start(){

        if(this.active){
            return;
        }


        this.active = true;


        console.log(
            "🚀 Runtime Service Starting..."
        );


        console.log(
            "🧠 Runtime Service Online"
        );

    }



    stop(){

        this.active = false;


        console.log(
            "⛔ Runtime Service Stopped"
        );

    }



    isActive(){

        return this.active;

    }



    status(){

        return {

            runtime:
                this.active
                ?
                "ONLINE"
                :
                "OFFLINE",


            kernel:
                kernel.isOnline()
                ?
                "ONLINE"
                :
                "OFFLINE"

        };

    }


}


export const runtimeService =
    new RuntimeService();