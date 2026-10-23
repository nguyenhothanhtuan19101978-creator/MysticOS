import type { RuntimeCommand }
from "./FounderRuntimeCommandAdapter";


export interface FounderRuntimeCommandContract {

    command: RuntimeCommand;

    source:
        "FOUNDER";

    verified: boolean;

    createdAt: number;
}


export class FounderRuntimeCommandContractFactory {


    static create(
        command: RuntimeCommand
    ): FounderRuntimeCommandContract {


        return {

            command,

            source: "FOUNDER",

            verified: true,

            createdAt: Date.now()
        };
    }
}
