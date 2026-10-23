export type JSXMigrationAction =
    | "EXTRACT_COMPONENT"
    | "MOVE_LOGIC"
    | "RENAME_SYMBOL"
    | "SPLIT_MODULE";


export type JSXMigrationRisk =
    | "LOW"
    | "MEDIUM"
    | "HIGH";


export interface JSXSafeMigrationPlan {

    id:string;

    action:JSXMigrationAction;

    targetNodeId:string;

    description:string;

    risk:JSXMigrationRisk;

    confidence:number;

    reversible:boolean;

    approved:boolean;

}