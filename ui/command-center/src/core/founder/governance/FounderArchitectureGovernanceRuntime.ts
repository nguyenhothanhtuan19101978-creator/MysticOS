import type {
  FounderGovernanceEvaluationRequest,
  FounderGovernanceEvaluationResult,
  FounderArchitectureGovernanceRule,
} from "./FounderArchitectureGovernanceContract";


import {
    getFounderArchitectureGovernanceRules
} from "./FounderArchitectureGovernanceRegistry";


export class FounderArchitectureGovernanceRuntime {


    private readonly rules:
        readonly FounderArchitectureGovernanceRule[];


    constructor()
    {
        this.rules =
            getFounderArchitectureGovernanceRules();
    }


    evaluate(
        request:
            FounderGovernanceEvaluationRequest
    ):
        FounderGovernanceEvaluationResult
    {

        const matchedRules =
            this.rules
                .filter(rule =>
                    this.matchesScope(
                        rule,
                        request
                    )
                )
                .map(rule => rule.id);


        const blockingRule =
            this.rules.find(rule =>
                rule.severity === "blocking" &&
                matchedRules.includes(rule.id)
            );


        if(blockingRule)
        {
            return {

                allowed:
                    false,

                matchedRules,

                requiredRecovery:
                    blockingRule.requiredEvidence,

                reason:
                    `Blocked by governance rule: ${blockingRule.id}`
            };
        }


        return {

            allowed:
                true,

            matchedRules,

            reason:
                "Governance validation passed."
        };
    }



    private matchesScope(
        rule:
            FounderArchitectureGovernanceRule,

        request:
            FounderGovernanceEvaluationRequest
    )
    {
        return rule.scope.includes(
            request.targetBoundary
        );
    }

}