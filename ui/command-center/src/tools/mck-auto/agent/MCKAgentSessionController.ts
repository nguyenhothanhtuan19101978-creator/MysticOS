import type {
    MCKAgentCommandRequest,
    MCKAgentCommandResult
} from "./MCKAgentCommandContract";


export interface MCKAgentSessionState {

    sessionId:
        string;


    active:
        boolean;


    currentMCK:
        string;


    startedAt:
        number;

}



export class MCKAgentSessionController {


    private state:
        MCKAgentSessionState;



    constructor(
        sessionId:
            string
    ){

        this.state = {

            sessionId,

            active:
                true,

            currentMCK:
                "",

            startedAt:
                Date.now()

        };

    }



    execute(
        request:
            MCKAgentCommandRequest
    ):
        MCKAgentCommandResult {


        this.state.currentMCK =
            request.mckId;



        return {

            accepted:
                this.state.active,


            command:
                request.command,


            sessionId:
                this.state.sessionId,


            timestamp:
                Date.now()

        };

    }



    getState():

        MCKAgentSessionState {


        return this.state;

    }



    shutdown():

        void {


        this.state.active =
            false;

    }

}