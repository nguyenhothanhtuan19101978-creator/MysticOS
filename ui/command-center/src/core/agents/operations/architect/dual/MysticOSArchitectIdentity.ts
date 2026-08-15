import type {
    MysticOSArchitectRole
} from "./MysticOSArchitectRole";

export interface MysticOSArchitectIdentity {

    architectId:string;

    pairId:string;

    role:MysticOSArchitectRole;

    name:string;

    version:string;

    mandate:string;

    independentReasoning:boolean;

    createdAt:number;

}
