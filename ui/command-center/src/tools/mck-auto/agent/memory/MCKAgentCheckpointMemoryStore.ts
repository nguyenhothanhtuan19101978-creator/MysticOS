import type {

    MCKAgentCheckpointRecord,

    MCKAgentCheckpointQuery

} from "./MCKAgentCheckpointMemoryContract";



export class MCKAgentCheckpointMemoryStore {



    private checkpoints:

        MCKAgentCheckpointRecord[] = [];





    save(

        checkpoint:

            MCKAgentCheckpointRecord

    ): void {


        this.checkpoints.push(

            checkpoint

        );

    }





    latest(

        query:

            MCKAgentCheckpointQuery

    ):

        MCKAgentCheckpointRecord | undefined {



        const records =

            this.checkpoints.filter(

                item =>

                    item.sessionId ===

                    query.sessionId

                    &&

                    item.mckId ===

                    query.mckId

            );



        return records[

            records.length - 1

        ];

    }





    all(){

        return [

            ...this.checkpoints

        ];

    }

}