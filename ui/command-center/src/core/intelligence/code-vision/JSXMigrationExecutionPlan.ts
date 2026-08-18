import type {
    JSXMigrationExecutionStep,
} from "./JSXMigrationExecutionStep";


export interface JSXMigrationExecutionPlan {

    executable:boolean;

    steps:ReadonlyArray<JSXMigrationExecutionStep>;

    rollbackAvailable:boolean;

}