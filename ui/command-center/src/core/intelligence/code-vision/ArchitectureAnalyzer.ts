import type { ArchitectureResult } from "./ArchitectureRule";
import type { ArchitectureContext } from "./ArchitectureRule";
import type { ArchitectureRule } from "./ArchitectureRule";



export class ArchitectureAnalyzer {



    private rules:
        ArchitectureRule[] = [];



    registerRule(
        rule:ArchitectureRule
    ){

        this.rules.push(rule);

    }




    analyze(

        context:ArchitectureContext

    ):


    ArchitectureResult[] {


        return this.rules.map(

            rule=>

                rule.evaluate(context)

        );


    }


}