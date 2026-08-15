import type {
    OperationalWorksheetSemanticFact
} from "./OperationalWorksheetSemanticFact";

export interface OperationalWorksheetSemanticContext {

    agentId:string;

    worksheetName:string;

    facts:OperationalWorksheetSemanticFact[];

}
