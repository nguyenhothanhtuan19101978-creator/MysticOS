/**
 * Mystic Intelligence Framework (MIF)
 *
 * TelemetryCollector
 *
 * Stores runtime execution telemetry.
 *
 * MCK-016
 */


import type {
    ExecutionTelemetry
} from "./ExecutionTelemetry";





export class TelemetryCollector {



    private readonly records:
        ExecutionTelemetry[];






    constructor(){

        this.records =
            [];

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









    getAll():
    ExecutionTelemetry[] {


        return [
            ...this.records
        ];


    }









    findByExecution(
        executionId:
            string
    ):
    ExecutionTelemetry[] {


        return this.records.filter(

            record =>

                record.executionId
                ===
                executionId

        );


    }









    clear():
    void {


        this.records.length =
            0;


    }



}