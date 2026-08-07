export interface ExecutionCommandContract {


    commandId: string;


    command:
        "EXECUTE_TASK" |
        "GET_EXECUTION_STATE";


    payload: unknown;


    timestamp: number;
}



export interface ExecutionCommandResult {


    success: boolean;


    commandId: string;


    result?: unknown;


    error?: string;


    timestamp: number;
}