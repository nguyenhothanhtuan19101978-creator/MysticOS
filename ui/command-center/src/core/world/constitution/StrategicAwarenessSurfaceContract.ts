/**
 * Strategic Awareness Surface Contract
 *
 * MCK-126.6.1
 *
 * Defines the constitutional boundary
 * between strategic world projection
 * and command center awareness.
 */


export type StrategicAwarenessLevel =

  | "DORMANT"

  | "OBSERVING"

  | "ACTIVE"

  | "CRITICAL";



export type StrategicHealthStatus =

  | "HEALTHY"

  | "WARNING"

  | "DEGRADED"

  | "FAILED";



export interface StrategicAwarenessMetric {

  readonly id:string;

  readonly name:string;

  readonly value:number;

  readonly status:
    StrategicHealthStatus;

}

export interface StrategicAwarenessDemand {
  readonly issue: string;
  readonly target: string;
  readonly provenance: string;
  readonly evidencePath: string;
  readonly objective: string;
  readonly question: string;
  readonly checkpoint: string;
}

export interface StrategicAwarenessSignal {

  readonly signalId:string;

  readonly source:string;

  readonly level:
    StrategicAwarenessLevel;

  readonly message:string;

  readonly timestamp:number;
  readonly demand?: StrategicAwarenessDemand;

}



export interface StrategicAwarenessSurface {

  readonly surfaceId:string;

  readonly timestamp:number;


  readonly awarenessLevel:
    StrategicAwarenessLevel;


  readonly health:
    StrategicHealthStatus;


  readonly metrics:
    readonly StrategicAwarenessMetric[];


  readonly signals:
    readonly StrategicAwarenessSignal[];

}



export interface StrategicAwarenessSurfaceProvider {

  getSurface():
    StrategicAwarenessSurface;

}
