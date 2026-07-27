// src/core/intelligence/IntelligenceSnapshot.ts


export interface IntelligenceSnapshot {


    timestamp:number;



    healthScore:number;



    system:


    {

        status:string;

        version:string;

    };



    runtime:


    {

        status:string;

        activeCommands:number;

    };



    activity:


    {

        total:number;

        recent:number;

    };



    security:


    {

        status:string;

        events:number;

    };


}