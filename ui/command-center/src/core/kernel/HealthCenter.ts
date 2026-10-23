// src/core/kernel/HealthCenter.ts


export const HealthStatus = {


    HEALTHY:
        "HEALTHY",


    DEGRADED:
        "DEGRADED",


    UNHEALTHY:
        "UNHEALTHY",


    UNKNOWN:
        "UNKNOWN"


} as const;



export type HealthStatus =
    typeof HealthStatus[keyof typeof HealthStatus];





export interface HealthReport {


    id:string;


    status:HealthStatus;


    message?:string;


    updatedAt:number;


}






export class HealthCenter {



    private reports:
        Map<string, HealthReport>
        =
        new Map();








    register(
        id:string
    ):void{


        if(
            this.reports.has(id)
        ){

            return;

        }



        this.reports.set(
            id,
            {

                id,

                status:
                    HealthStatus.UNKNOWN,


                updatedAt:
                    Date.now()

            }

        );


    }









    update(
        id:string,
        status:HealthStatus,
        message?:string
    ):void{


        this.reports.set(
            id,
            {

                id,

                status,

                message,

                updatedAt:
                    Date.now()

            }

        );


    }









    get(
        id:string
    ):
    HealthReport | undefined{


        return this.reports.get(
            id
        );


    }









    getAll():
    HealthReport[]{


        return Array.from(
            this.reports.values()
        );


    }









    getSystemHealth():
    HealthStatus{


        const reports =
            this.getAll();



        if(
            reports.length === 0
        ){

            return HealthStatus.UNKNOWN;

        }





        if(
            reports.some(
                report =>
                    report.status ===
                    HealthStatus.UNHEALTHY
            )
        ){

            return HealthStatus.UNHEALTHY;

        }







        if(
            reports.some(
                report =>
                    report.status ===
                    HealthStatus.DEGRADED
            )
        ){

            return HealthStatus.DEGRADED;

        }






        return HealthStatus.HEALTHY;


    }









    clear():void{


        this.reports.clear();


    }


}