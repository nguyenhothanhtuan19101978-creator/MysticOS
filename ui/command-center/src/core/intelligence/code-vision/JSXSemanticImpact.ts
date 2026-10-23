export type JSXImpactLevel =
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";


export interface JSXSemanticImpact {

    sourceId:string;

    targetId:string;

    level:JSXImpactLevel;

    reason:string;

    dependencyPath:string[];

}


export interface JSXSemanticImpactReport {

    impactedNodes:
        readonly JSXSemanticImpact[];

    affectedCount:number;

    risk:
        JSXImpactLevel;

    valid:boolean;

}