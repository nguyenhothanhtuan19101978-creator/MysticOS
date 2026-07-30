export class EvolutionGovernanceGuard {


    review(
        proposal: unknown
    ) {


        return {

            proposal,

            status:
                "pending-governance-review",

            approved:
                false

        };

    }


}
