export type IntelligenceRuntimeStatus =

    | "IDLE"

    | "PROCESSING"

    | "AVAILABLE"

    | "ERROR";



export interface IntelligenceRuntimeHealth {

    status:
        IntelligenceRuntimeStatus;

    lastEvent:
        number;

    healthy:
        boolean;
}



export class FounderIntelligenceRuntimeMonitor {



    private status:
        IntelligenceRuntimeStatus =
        "IDLE";



    update(
        status: IntelligenceRuntimeStatus
    ): void {

        this.status =
            status;
    }



    check():
        IntelligenceRuntimeHealth {


        return {

            status:
                this.status,

            lastEvent:
                Date.now(),

            healthy:
                this.status !== "ERROR"
        };
    }
}
