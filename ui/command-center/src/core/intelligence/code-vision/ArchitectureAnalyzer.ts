import {

    ArchitectureRule,

    ArchitectureContext,

    ArchitectureResult

}
from "./ArchitectureRule";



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