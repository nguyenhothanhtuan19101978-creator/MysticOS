import type {
    MysticOSArchitectIdentity
} from "./MysticOSArchitectIdentity";

import type {
    MysticOSArchitectPair
} from "./MysticOSArchitectPair";

export class MysticOSArchitectIdentityRegistry {

    private readonly pairs =
        new Map<
            string,
            MysticOSArchitectPair
        >();

    register(
        pair:MysticOSArchitectPair
    ):MysticOSArchitectPair {

        if (
            pair.proposer.role !==
            "PROPOSER"
        ){

            throw new Error(
                "Architect pair proposer must have PROPOSER role."
            );

        }

        if (
            pair.challenger.role !==
            "CHALLENGER"
        ){

            throw new Error(
                "Architect pair challenger must have CHALLENGER role."
            );

        }

        if (
            pair.proposer.architectId ===
            pair.challenger.architectId
        ){

            throw new Error(
                "Architect pair members must have distinct identities."
            );

        }

        if (
            !pair.proposer.independentReasoning ||
            !pair.challenger.independentReasoning
        ){

            throw new Error(
                "Both architects must preserve independent reasoning."
            );

        }

        this.pairs.set(
            pair.pairId,
            pair
        );

        return pair;

    }

    get(
        pairId:string
    ){

        return this.pairs.get(
            pairId
        );

    }

    list(){

        return [
            ...this.pairs.values()
        ];

    }

}
