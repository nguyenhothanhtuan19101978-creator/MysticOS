/**
 * MCK-TEMPLE-EYE-002-C
 *
 * Mystic Eye Architecture Observation Contract
 *
 * Responsibility:
 * - Carry architecture observation data
 * - No decision
 * - No repair
 * - No memory ownership
 */


export interface MysticEyeArchitectureObservation {


  filePath: string;


  symbols: string[];


  imports: string[];


  exports: string[];


  observedAt: number;


}