import type {
  StrategicAwarenessCommandBridge,
  StrategicAwarenessCommandRequest,
  StrategicAwarenessCommandResult
} from "../../../core/world/constitution/StrategicAwarenessCommandBridgeContract";

import {
  strategicAwarenessCommandBridgeAdapter
} from "../../../core/world/constitution/StrategicAwarenessCommandBridgeAdapter";


export interface StrategicAwarenessCommandBinding {

  execute(
    request:
    StrategicAwarenessCommandRequest
  ):
    StrategicAwarenessCommandResult;

}


export class StrategicAwarenessCommandBridgeBinding
implements StrategicAwarenessCommandBinding {


  private readonly bridge:
    StrategicAwarenessCommandBridge;


  constructor(
    bridge:
    StrategicAwarenessCommandBridge
  ){
    this.bridge = bridge;
  }


  execute(
    request:
    StrategicAwarenessCommandRequest
  ):
  StrategicAwarenessCommandResult {

    return this.bridge.execute(
      request
    );

  }

}


export const strategicAwarenessCommandBridgeBinding =
new StrategicAwarenessCommandBridgeBinding(
  strategicAwarenessCommandBridgeAdapter
);
