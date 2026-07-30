import { IntelligencePolicyManager }
from "./IntelligencePolicyManager";

import { ContextRiskAnalyzer }
from "./ContextRiskAnalyzer";

import { GovernanceAuditTrail }
from "./GovernanceAuditTrail";


export class ContextGovernanceEngine {


    private policy =
        new IntelligencePolicyManager();


    private risk =
        new ContextRiskAnalyzer();


    private audit =
        new GovernanceAuditTrail();



    govern(
        source: string,
        payload: unknown
    ) {


        const policy =
            this.policy.check(source);


        const risk =
            this.risk.analyze(payload);


        const result = {

            approved:
                policy.allowed,

            risk,

            payload

        };


        this.audit.record(result);


        return result;

    }


}
