 /**
 * MysticOS Constitution Intelligence Interface
 *
 * ConstitutionIntelligenceFacade
 *
 * MCK-028.5-A
 *
 * Founder-facing read-only Constitution access.
 */



import type {

    IntelligenceQueryBridge

} from "../../intelligence/query/IntelligenceQueryBridge";



import type {

    ConstitutionStatusView,
    ConstitutionRuleView,
    ConstitutionAuditView,
    ConstitutionObservationView,
    ConstitutionSnapshotView

} from "./ConstitutionIntelligenceTypes";







export class ConstitutionIntelligenceFacade {



    private readonly queryBridge:

        IntelligenceQueryBridge;







    constructor(

        queryBridge:

            IntelligenceQueryBridge

    ){


        this.queryBridge =

            queryBridge;


    }









    async getStatus():

    Promise<ConstitutionStatusView>{



        const result =

            await this.queryBridge.query(

                "get-constitution-status"

            );





        const data = result.data as { active?: boolean; rules?: unknown[]; auditCount?: number };





        return {


            active:

                data.active,



            rulesCount:

                data.rules?.length ?? 0,



            auditCount:

                data.auditCount ?? 0


        };


    }









    async getRules():

    Promise<ConstitutionRuleView[]>{



        const result =

            await this.queryBridge.query(

                "get-constitution-rules"

            );





        return (

            result.data ?? []

        ) as ConstitutionRuleView[];


    }









    async getAudit():

    Promise<ConstitutionAuditView[]>{



        const result =

            await this.queryBridge.query(

                "get-constitution-audit"

            );





        return (

            result.data ?? []

        ) as ConstitutionAuditView[];


    }









    async getObservation():

    Promise<ConstitutionObservationView>{



        const result =

            await this.queryBridge.query(

                "get-constitution-observation"

            );





        return (

            result.data

        ) as ConstitutionObservationView;


    }









    async getSnapshot():

    Promise<ConstitutionSnapshotView>{



        const result =

            await this.queryBridge.query(

                "get-constitution-snapshot"

            );





        return (

            result.data

        ) as ConstitutionSnapshotView;


    }



}
