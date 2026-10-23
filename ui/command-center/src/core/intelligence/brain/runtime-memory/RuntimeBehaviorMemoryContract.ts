/**
 * Mystic Brain Future Runtime Memory Contract
 *
 * Reserved for future runtime learning.
 * Not connected to production execution.
 */

export const RUNTIME_BEHAVIOR_MEMORY_VERSION =
  "0.1";

export interface RuntimeBehaviorMemoryObservation {

  componentName:
    string;


  event:
    string;


  action:
    string;


  stateTransition?:
  {
    from:string;

    to:string;
  };


  consequence?:
  {
    ui?:string;

    reality?:string;

    intelligence?:string;
  };

}



export interface RuntimeBehaviorMemory {

  version:
    string;


  component:
    string;


  observations:
    readonly RuntimeBehaviorMemoryObservation[];

}