/**
 * Mystic Intelligence Framework (MIF)
 *
 * Artifact
 *
 * Represents information produced
 * by an Intelligence Stage.
 *
 * MCK-004
 */

export interface Artifact<T = unknown> {

    /**
     * Artifact identifier.
     */
    key: string;


    /**
     * Produced value.
     */
    value: T;


    /**
     * Stage identifier that produced artifact.
     */
    producer: string;


    /**
     * Creation timestamp.
     */
    timestamp: string;

}