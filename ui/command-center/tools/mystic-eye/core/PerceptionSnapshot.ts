/**
 * Mystic Eye Perception Snapshot
 *
 * MXA-EYE-001.A.1
 *
 * Responsibility:
 * Store observed reality.
 *
 * No decision authority.
 */


export interface PerceptionSnapshot {


    id:string;


    source:string;


    observedAt:string;


    signals:any;


    status:
        "OBSERVED";


}
