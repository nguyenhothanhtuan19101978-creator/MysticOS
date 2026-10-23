import type { JSXMigrationRisk } from "./JSXSafeMigrationPlan";


export class JSXMigrationRiskAnalyzer {


    analyze(
        dependencyCount:number
    ):JSXMigrationRisk {


        if(
            dependencyCount > 10
        ){
            return "HIGH";
        }


        if(
            dependencyCount > 5
        ){
            return "MEDIUM";
        }


        return "LOW";

    }

}