/**
 * Mystic Intelligence Framework (MIF)
 *
 * ExecutionTelemetry
 *
 * Runtime observation record.
 *
 * MCK-015
 */



export type TelemetryStatus =
    | "STARTED"
    | "COMPLETED"
    | "FAILED";







export interface ExecutionTelemetry {



    /**
     * Execution identity.
     */
    executionId:string;





    /**
     * Stage identity.
     */
    stageId:string;





    /**
     * Runtime status.
     */
    status:TelemetryStatus;





    /**
     * Start timestamp.
     */
    startedAt:string;





    /**
     * Completion timestamp.
     */
    completedAt?:string;





    /**
     * Execution duration.
     */
    durationMs?:number;





    /**
     * Failure information.
     */
    error?:string;



}