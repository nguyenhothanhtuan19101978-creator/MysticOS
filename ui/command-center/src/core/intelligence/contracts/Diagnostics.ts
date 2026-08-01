/**
 * Mystic Intelligence Framework (MIF)
 *
 * Diagnostics
 *
 * Represents execution observations
 * produced during Intelligence processing.
 *
 * MCK-005
 */


export type DiagnosticLevel =
    | "INFO"
    | "WARNING"
    | "ERROR"
    | "PERFORMANCE";



export interface Diagnostic {


    /**
     * Diagnostic severity level.
     */
    level: DiagnosticLevel;



    /**
     * Human readable message.
     */
    message: string;



    /**
     * Time when diagnostic was created.
     */
    timestamp: string;



    /**
     * Optional stage that produced diagnostic.
     */
    stage?: string;



}