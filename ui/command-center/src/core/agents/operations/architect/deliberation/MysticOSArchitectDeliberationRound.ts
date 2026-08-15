export type MysticOSDeliberationRoundStatus =
    | "OPEN"
    | "CLOSED";

export interface MysticOSArchitectDeliberationRound {

    roundId:string;

    proposalId:string;

    round:number;

    participants:string[];

    arguments:string[];

    status:MysticOSDeliberationRoundStatus;

    createdAt:number;

    closedAt:number | null;

    sealed:boolean;

}
