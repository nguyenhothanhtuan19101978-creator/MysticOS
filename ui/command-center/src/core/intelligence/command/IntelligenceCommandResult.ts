/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligenceCommandResult
 *
 * Standard command execution response.
 *
 * MCK-027.1
 */





export interface IntelligenceCommandResult {



    /**
     * Execution status
     */
    success:boolean;





    /**
     * Returned data
     */
    data?:
        unknown;





    /**
     * Runtime diagnostics
     */
    diagnostics?:
        string[];



}