/**
 * MCK-TEMPLE-EYE-002-B
 *
 * Mystic Eye File Observation Contract
 *
 * Responsibility:
 * - Represents file observation result
 * - No analysis
 * - No decision
 * - No memory ownership
 *
 * Eye observes.
 * Brain learns.
 */


export interface MysticEyeFileObservation {

  /**
   * Absolute or workspace relative path
   */
  path: string;


  /**
   * File extension
   */
  extension: string;


  /**
   * Raw file content
   */
  content: string;


  /**
   * Content size
   */
  size: number;


  /**
   * Observation timestamp
   */
  observedAt: number;

}