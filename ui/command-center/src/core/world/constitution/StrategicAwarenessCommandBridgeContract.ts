// src/core/world/constitution/StrategicAwarenessCommandBridgeContract.ts

import type {
  StrategicAwarenessSurface
} from "./StrategicAwarenessSurfaceContract";


export type StrategicAwarenessCommandType =
  | "OBSERVE_STRATEGIC_STATE"
  | "INSPECT_PLANNING_DRIFT"
  | "REQUEST_AWARENESS_REVIEW"
  | "REFRESH_AWARENESS_SURFACE";


export type StrategicAwarenessCommandStatus =
  | "READY"
  | "EXECUTED"
  | "REJECTED"
  | "FAILED";


export interface StrategicAwarenessCommandRequest {

  readonly commandId:
    string;

  readonly command:
    StrategicAwarenessCommandType;

  readonly issuedAt:
    number;

}


export interface StrategicAwarenessCommandResult {

  readonly commandId:
    string;

  readonly status:
    StrategicAwarenessCommandStatus;

  readonly message:
    string;

  readonly timestamp:
    number;

  readonly surface?:
    StrategicAwarenessSurface;

}


export interface StrategicAwarenessCommandBridge {

  execute(
    request:
      StrategicAwarenessCommandRequest
  ):
    StrategicAwarenessCommandResult;

}
