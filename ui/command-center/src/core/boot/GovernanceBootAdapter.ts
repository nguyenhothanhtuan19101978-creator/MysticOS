import {
    governanceBootstrap
} from "../governance-intelligence";


export class GovernanceBootAdapter {


    async initialize(): Promise<void> {


        await governanceBootstrap
            .initialize();


    }


}


export const governanceBootAdapter =
    new GovernanceBootAdapter();
