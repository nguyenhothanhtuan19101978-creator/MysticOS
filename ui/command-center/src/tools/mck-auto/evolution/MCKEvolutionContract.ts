export type MCKEvolutionState =
    | "OBSERVE"
    | "DECIDE"
    | "EXECUTE"
    | "LEARN"
    | "OPTIMIZE";


export interface MCKEvolutionContext {


    mckId:
        string;


    currentState:
        MCKEvolutionState;


    confidence:
        number;


    success:
        boolean;


    timestamp:
        number;

}



export interface MCKEvolutionResult {


    nextState:
        MCKEvolutionState;


    evolved:
        boolean;


    reason:
        string;


    timestamp:
        number;

}