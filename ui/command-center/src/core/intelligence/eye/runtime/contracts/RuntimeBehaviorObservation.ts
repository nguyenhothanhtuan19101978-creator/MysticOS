/**
 * MCK-EYE-RUNTIME-OBSERVATION-001
 *
 * Runtime Behavior Observation Contract
 *
 * Boundary between:
 *
 * Mystic Eyes
 *        |
 *        v
 * Runtime Observation
 *        |
 *        v
 * Mystic Brain (future)
 *
 * NOTE:
 * This is NOT Runtime Behavior Matrix.
 * Matrix belongs to Mystic Brain future learning layer.
 */


export interface RuntimeBehaviorObservation {


 /**
  * Source file observed
  */
 readonly sourceFile:
  string;



 /**
  * React/component identity
  */
 readonly componentName:
  string;



 /**
  * Detected runtime behaviors
  */
 readonly behaviors:
  readonly string[];



 /**
  * Events discovered
  */
 readonly events:
  readonly string[];



 /**
  * External dependencies
  */
 readonly dependencies:
  readonly string[];



 /**
  * Optional state transitions
  */
 readonly stateChanges:
  readonly string[];

}
