export interface DecisionQualityScore {


    decisionId:string;


    score:number;


    confidence:number;


    factors:{


        trace:number;


        risk:number;


        prediction:number;


        feedback:number;


    };


    timestamp:number;


}

