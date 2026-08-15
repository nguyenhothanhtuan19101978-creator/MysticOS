import type {
    MysticOSArchitectIdentity
} from "./MysticOSArchitectIdentity";

import type {
    MysticOSArchitectRole
} from "./MysticOSArchitectRole";

export interface MysticOSArchitectPair {

    pairId:string;

    proposer:MysticOSArchitectIdentity;

    challenger:MysticOSArchitectIdentity;

    independent:boolean;

    createdAt:number;

}

export class MysticOSDualArchitectFactory {

    create(
        pairId:string
    ):MysticOSArchitectPair {

        const now =
            Date.now();

        const proposer:
            MysticOSArchitectIdentity = {

            architectId:
                pairId + "-A",

            pairId,

            role:
                "PROPOSER",

            name:
                "MysticOS Architect Proposer",

            version:
                "1.0.0",

            mandate:
                "Construct hypotheses, strategies and operational proposals from observed reality.",

            independentReasoning:
                true,

            createdAt:
                now

        };

        const challenger:
            MysticOSArchitectIdentity = {

            architectId:
                pairId + "-B",

            pairId,

            role:
                "CHALLENGER",

            name:
                "MysticOS Architect Challenger",

            version:
                "1.0.0",

            mandate:
                "Independently challenge assumptions, evidence, strategies and proposed outcomes.",

            independentReasoning:
                true,

            createdAt:
                now

        };

        return {

            pairId,

            proposer,

            challenger,

            independent:
                proposer.independentReasoning &&
                challenger.independentReasoning,

            createdAt:
                now

        };

    }

}
