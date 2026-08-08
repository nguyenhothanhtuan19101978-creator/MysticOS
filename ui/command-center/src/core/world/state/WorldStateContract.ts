import type {
    WorldIdentifier
} from "../events/WorldEventContract";


export type WorldStateStatus =
    | "ACTIVE"
    | "SYNCING"
    | "DEGRADED"
    | "UNKNOWN";



export interface WorldStateContract {


    stateId:
        string;


    world:
        WorldIdentifier;


    status:
        WorldStateStatus;


    version:
        number;


    data:
        unknown;



    evidenceId?:
        string;



    updatedAt:
        number;

}