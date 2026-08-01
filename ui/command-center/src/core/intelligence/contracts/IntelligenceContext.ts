/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligenceContext
 *
 * Shared execution context passed through every
 * Intelligence Stage.
 *
 * MCK-001
 */

export interface IntelligenceMetadata {

    /**
     * Domain identifier.
     *
     * Examples:
     * - Architecture
     * - Runtime
     * - Memory
     */
    domain: string;

    /**
     * Context version.
     */
    version: string;

    /**
     * Context creation timestamp.
     */
    timestamp: string;

}

export interface IntelligenceDiagnostic {

    level:
        | "INFO"
        | "WARNING"
        | "ERROR"
        | "PERFORMANCE";

    message: string;

    timestamp: string;

    stage?: string;

}

export interface IntelligenceArtifact<T = unknown> {

    /**
     * Artifact identifier.
     */
    key: string;

    /**
     * Produced value.
     */
    value: T;

    /**
     * Stage identifier.
     */
    producer: string;

    /**
     * Production timestamp.
     */
    timestamp: string;

}

export interface IntelligenceContext<
    TEvidence = unknown,
    TState = unknown
> {

    /**
     * Original immutable evidence.
     */
    readonly evidence: TEvidence;

    /**
     * Shared mutable state.
     */
    state?: TState;

    /**
     * Runtime metadata.
     */
    readonly metadata: IntelligenceMetadata;

    /**
     * Produced artifacts.
     */
    artifacts: Map<
        string,
        IntelligenceArtifact
    >;

    /**
     * Diagnostics generated during execution.
     */
    diagnostics: IntelligenceDiagnostic[];

}