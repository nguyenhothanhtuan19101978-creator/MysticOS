/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligenceMetrics
 *
 * Standard metrics model for
 * Intelligence Runtime Observability.
 *
 * MCK-027.8
 */



export interface IntelligenceMetrics {



    /**
     * Total executed commands.
     */
    totalExecutions:number;





    /**
     * Successful executions.
     */
    successfulExecutions:number;





    /**
     * Failed executions.
     */
    failedExecutions:number;





    /**
     * Execution success ratio.
     */
    successRate:number;





    /**
     * Execution failure ratio.
     */
    failureRate:number;





    /**
     * Average command duration.
     */
    averageDurationMs:number;





    /**
     * Latest execution timestamp.
     */
    lastExecutionAt?:
        string;



}