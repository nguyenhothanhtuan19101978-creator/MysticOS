import type {
    ConstitutionDecision
}
from "../kernel/ConstitutionKernelContract";


import {
    ConstitutionRuleEngine
}
from "../rule/ConstitutionRuleEngine";


import {
    ConstitutionEvidenceStore
}
from "../evidence/ConstitutionEvidenceStore";


import type {
    ConstitutionEvidenceContract
}
from "../evidence/ConstitutionEvidenceContract";



export class ConstitutionDecisionPipeline {



    private readonly ruleEngine:

        ConstitutionRuleEngine;



    private readonly evidenceStore:

        ConstitutionEvidenceStore;



    constructor(

        ruleEngine:

            ConstitutionRuleEngine,


        evidenceStore:

            ConstitutionEvidenceStore

    ) {


        this.ruleEngine = ruleEngine;


        this.evidenceStore = evidenceStore;

    }



    evaluate(

        action:

            string

    ):

        ConstitutionDecision {



        const decision =

            this.ruleEngine.evaluate(

                action

            );



        const evidence:

            ConstitutionEvidenceContract = {


                evidenceId:

                    crypto.randomUUID(),



                action,



                decision,



                reason:

                    decision === "DENY"

                        ?

                    "Constitution rule rejected action"

                        :

                    "Action satisfies constitutional rules",



                timestamp:

                    Date.now(),



                source:

                    "CONSTITUTION_KERNEL"

            };



        this.evidenceStore.record(

            evidence

        );



        return decision;

    }

}