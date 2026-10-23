/**
 * MCK-EYE-RUNTIME-OBSERVATION-002
 *
 * Runtime Behavior Observation Adapter
 *
 * Converts extractor output into
 * Mystic Eyes Observation Contract.
 *
 * NOTE:
 * No Runtime Behavior Matrix here.
 * Matrix belongs to Mystic Brain.
 */


import type {
 RuntimeBehaviorObservation
} from "./contracts/RuntimeBehaviorObservation";



export interface RuntimeBehaviorExtractorResult {

 readonly sourceFile?: string;

 readonly componentName?: string;

 readonly behaviors?: readonly string[];

 readonly events?: readonly string[];

 readonly dependencies?: readonly string[];

 readonly stateChanges?: readonly string[];

}




export class RuntimeBehaviorObservationAdapter {


 adapt(
  input:
   RuntimeBehaviorExtractorResult,
 ):
  RuntimeBehaviorObservation {


  return {

   sourceFile:
    input.sourceFile
    ??
    "unknown",


   componentName:
    input.componentName
    ??
    "unknown",


   behaviors:
    input.behaviors
    ??
    [],


   events:
    input.events
    ??
    [],


   dependencies:
    input.dependencies
    ??
    [],


   stateChanges:
    input.stateChanges
    ??
    [],

  };

 }


}
