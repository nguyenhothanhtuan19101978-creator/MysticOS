/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligenceExecutionContext
 *
 * Runtime state of an intelligence execution.
 *
 * MCK-012
 */


export type ExecutionStatus =
    | "CREATED"
    | "RUNNING"
    | "COMPLETED"
    | "FAILED";





export interface IntelligenceExecutionContext {


    /**
     * Unique execution identifier.
     */
    executionId: string;



    /**
     * Current execution state.
     */
    status: ExecutionStatus;



    /**
     * Execution start timestamp.
     */
    startedAt: string;



    /**
     * Completion timestamp.
     */
    completedAt?: string;



    /**
     * Runtime metadata.
     */
    metadata:
        Record<
            string,
            unknown
        >;



}