/**
 * MysticOS Runtime Healing Constitution Dashboard Adapter v1.0
 *
 * Role:
 * - Convert constitution awareness reports into dashboard state
 * - Read-only intelligence presentation layer
 * - No authority
 */



import type {

    ConstitutionAwarenessReport

}
from "./RuntimeHealingConstitutionAwarenessReportGenerator";







export interface ConstitutionDashboardState {


    module:string;


    status:string;


    confidence:number;


    message:string;


    updatedAt:number;


}








export class RuntimeHealingConstitutionDashboardAdapter {







    adapt(

        report:

            ConstitutionAwarenessReport

    ):

    ConstitutionDashboardState {







        return {


            module:

                "CONSTITUTION_INTELLIGENCE",



            status:

                report.status,



            confidence:

                report.confidence,



            message:

                report.summary,



            updatedAt:

                report.generatedAt


        };



    }





}







export const runtimeHealingConstitutionDashboardAdapter =

    new RuntimeHealingConstitutionDashboardAdapter();