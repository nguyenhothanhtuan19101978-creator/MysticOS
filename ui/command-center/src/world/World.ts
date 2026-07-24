export type WorldStatus =
    | "ACTIVE"
    | "INACTIVE";


export interface World {

    id: string;

    name: string;

    description?: string;

    spaces: string[];

    status: WorldStatus;

    createdAt: Date;

}