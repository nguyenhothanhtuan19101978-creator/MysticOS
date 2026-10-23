/**
 * Mystic Intelligence Framework (MIF)
 *
 * ExecutionTelemetryStore
 *
 * Stores command execution telemetry.
 *
 * MCK-027.6
 */


import type {
    ExecutionTelemetry
}
from "./ExecutionTelemetry";







export class ExecutionTelemetryStore {



    private readonly records:
        ExecutionTelemetry[];






    constructor(){


        this.records = [];


    }








    record(

        telemetry:
            ExecutionTelemetry

    ):
    void {



        this.records.push(

            telemetry

        );


    }








    list():

    ExecutionTelemetry[] {


        return [

            ...this.records

        ];


    }








    latest():

    ExecutionTelemetry | undefined {


        return this.records.at(

            -1

        );


    }



}