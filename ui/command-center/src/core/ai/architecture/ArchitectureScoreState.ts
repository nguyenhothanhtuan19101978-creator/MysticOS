/**
 * MysticOS Architecture Intelligence
 *
 * Architecture Score State Contract
 *
 * MCK-019.C.6.6.7
 */


export interface ArchitectureScoreState {


    score:number;



    health:
        "EXCELLENT"
        |
        "GOOD"
        |
        "WARNING"
        |
        "CRITICAL";



    factors:{


        dependency:number;


        circular:number;


        layering:number;


        complexity:number;


    };


}