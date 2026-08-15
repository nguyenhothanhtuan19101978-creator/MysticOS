export type MysticOSArchitectRole =
    | "PROPOSER"
    | "CHALLENGER";

export type MysticOSArchitectAuthority =
    | "OBSERVE"
    | "PROPOSE"
    | "CHALLENGE"
    | "RECOMMEND";

export interface MysticOSArchitectRoleDefinition {

    role:MysticOSArchitectRole;

    mandate:string;

    authorities:MysticOSArchitectAuthority[];

    forbiddenAuthorities:MysticOSArchitectAuthority[];

    independenceRequired:boolean;

}
