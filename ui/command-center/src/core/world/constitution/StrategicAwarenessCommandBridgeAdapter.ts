// src/core/world/constitution/StrategicAwarenessCommandBridgeAdapter.ts

import type {
  StrategicAwarenessCommandBridge,
  StrategicAwarenessCommandRequest,
  StrategicAwarenessCommandResult
} from "./StrategicAwarenessCommandBridgeContract";

import {
  strategicAwarenessSurfaceProvider
} from "./StrategicAwarenessSurfaceProvider";


export class StrategicAwarenessCommandBridgeAdapter
implements StrategicAwarenessCommandBridge {

  execute(
    request: StrategicAwarenessCommandRequest
  ): StrategicAwarenessCommandResult {


    const surface =
      strategicAwarenessSurfaceProvider.getSurface();


    switch (request.command) {


      case "OBSERVE_STRATEGIC_STATE":
        // falls through

      case "REFRESH_AWARENESS_SURFACE":

        return {

          commandId:
            request.commandId,

          status:
            "EXECUTED",

          message:
            "Strategic awareness surface observed.",

          timestamp:
            Date.now(),

          surface

        };


      case "INSPECT_PLANNING_DRIFT":

        return {

          commandId:
            request.commandId,

          status:
            "EXECUTED",

          message:
            "Strategic planning drift inspection completed.",

          timestamp:
            Date.now(),

          surface

        };


      case "REQUEST_AWARENESS_REVIEW":

        return {

          commandId:
            request.commandId,

          status:
            "EXECUTED",

          message:
            "Strategic awareness review requested.",

          timestamp:
            Date.now(),

          surface

        };


      default:

        return {

          commandId:
            request.commandId,

          status:
            "REJECTED",

          message:
            "Unsupported strategic awareness command.",

          timestamp:
            Date.now()

        };

    }

  }

}


export const strategicAwarenessCommandBridgeAdapter =
new StrategicAwarenessCommandBridgeAdapter();
