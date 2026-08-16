import {
    DefaultMysticRuntimeStateProvider
}
from "./MysticRuntimeStateProvider";


export interface MysticCommandSurfaceState {

    realityState: string;

    runtimeState: string;

    constitutionState: string;

    presence: string[];

}



const provider =
    new DefaultMysticRuntimeStateProvider();



export function getMysticCommandSurfaceState():
MysticCommandSurfaceState {


    return provider.getState();


}