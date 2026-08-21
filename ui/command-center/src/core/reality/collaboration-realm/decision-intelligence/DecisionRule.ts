/**
 *
 * Decision Rule
 *
 */


export interface DecisionRule {


    id:string;


    name:string;



    evaluate:

    (

        context:any

    )=>boolean;



    createDecision:

    (

        context:any

    )=>{

        title:string;

        reason:string;

        priority:

        "LOW"|

        "MEDIUM"|

        "HIGH"|

        "CRITICAL";

    };


}