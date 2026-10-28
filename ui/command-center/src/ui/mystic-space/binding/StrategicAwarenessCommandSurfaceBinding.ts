import type {
 StrategicAwarenessCommandResult
} from "../../../core/world/constitution/StrategicAwarenessCommandBridgeContract";


import {
 strategicAwarenessCommandBridgeBinding
} from "./StrategicAwarenessCommandBridgeBinding";


export interface StrategicAwarenessCommandSurfaceBinding {

 execute():
 StrategicAwarenessCommandResult;

}


export class StrategicAwarenessCommandSurfaceBindingImpl
implements StrategicAwarenessCommandSurfaceBinding {


 execute():
 StrategicAwarenessCommandResult {

   return strategicAwarenessCommandBridgeBinding.execute({
      commandId: crypto.randomUUID(),
      issuedAt: Date.now(),
      command: "OBSERVE_STRATEGIC_STATE"
    });

 }

}


export const strategicAwarenessCommandSurfaceBinding =
new StrategicAwarenessCommandSurfaceBindingImpl();

