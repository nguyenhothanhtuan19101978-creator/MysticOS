// src/core/runtime/memory/MemoryTelemetry.ts


export type MemorySignalType =

    | "HEALTH"

    | "LEARNING"

    | "EVOLUTION"

    | "ACTIVITY";





export interface MemoryTelemetryEntry {


    type:
        MemorySignalType;



    value:
        number;



    message:
        string;



    timestamp:
        number;


}







export class MemoryTelemetry {



    private signals:
        MemoryTelemetryEntry[] = [];







    record(

        type:
        MemorySignalType,

        value:number,

        message:string

    ):MemoryTelemetryEntry {



        const entry:
            MemoryTelemetryEntry = {


                type,


                value,


                message,


                timestamp:
                    Date.now()


            };



        this.signals.push(
            entry
        );



        return entry;


    }







    latest(

        limit:number = 20

    ):

    MemoryTelemetryEntry[] {


        return [

            ...this.signals

        ]

        .sort(

            (a,b)=>

            b.timestamp
            -
            a.timestamp

        )

        .slice(

            0,

            limit

        );


    }







    all():

    MemoryTelemetryEntry[] {


        return [

            ...this.signals

        ];


    }







    stats(){


        return {


            total:
                this.signals.length,


            health:
                this.count("HEALTH"),


            learning:
                this.count("LEARNING"),


            evolution:
                this.count("EVOLUTION"),


            activity:
                this.count("ACTIVITY")


        };


    }







    private count(

        type:
        MemorySignalType

    ){


        return this.signals.filter(

            item =>

            item.type === type

        ).length;


    }



}







export const memoryTelemetry =
    new MemoryTelemetry();