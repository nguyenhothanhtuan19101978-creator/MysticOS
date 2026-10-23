/**
 * Mystic Intelligence Framework (MIF)
 *
 * StageResult
 *
 * Execution result returned by an
 * Intelligence Stage.
 *
 * MCK-003
 */

export interface StageResult {

    /**
     * Indicates whether the stage completed successfully.
     */
    success: boolean;

    /**
     * Stage execution duration in milliseconds.
     */
    durationMs: number;

}