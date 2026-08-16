import {
    DefaultTempleRuntimeStateSource
}
from "./TempleRuntimeStateSource";



export interface MysticRuntimeState {

    realityState: string;

    runtimeState: string;

    constitutionState: string;

    presence: string[];

}



export interface MysticRuntimeStateProvider {

    getState():
        MysticRuntimeState;

}



const templeSource =
    new DefaultTempleRuntimeStateSource();



export class DefaultMysticRuntimeStateProvider
implements MysticRuntimeStateProvider {


    getState():
        MysticRuntimeState {

        return templeSource.readState();

    }

}