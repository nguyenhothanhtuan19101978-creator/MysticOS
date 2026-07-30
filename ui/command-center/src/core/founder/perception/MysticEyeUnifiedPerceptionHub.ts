import type { MysticEyeSignal }
from "./MysticEyeObservationGateway";



export class MysticEyeUnifiedPerceptionHub {


    private listeners:
        Array<(signal: MysticEyeSignal) => void> = [];




    subscribe(
        listener:
            (signal: MysticEyeSignal) => void
    ):
        ()=>void {


        this.listeners.push(
            listener
        );



        return ()=>{


            this.listeners =
                this.listeners.filter(

                    item =>
                        item !== listener

                );


        };


    }




    receive(
        signal:MysticEyeSignal
    ):void {


        this.listeners.forEach(

            listener =>
                listener(signal)

        );


    }


}





export const mysticEyeUnifiedPerceptionHub =
    new MysticEyeUnifiedPerceptionHub();
