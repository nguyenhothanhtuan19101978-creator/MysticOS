import type {

    MemoryCommandContract

} from "./MemoryCommandContract";


import {

    ExperienceMemoryStore

} from "../ExperienceMemoryStore";


import {

    DecisionMemoryAdapter

} from "../decision/DecisionMemoryAdapter";



export class MemoryCommandHandler {



    private readonly store:

        ExperienceMemoryStore;



    private readonly decisionMemory:

        DecisionMemoryAdapter;



    constructor(

        store?:

            ExperienceMemoryStore,


        decisionMemory?:

            DecisionMemoryAdapter

    ) {


        this.store =

            store ??

            new ExperienceMemoryStore();



        this.decisionMemory =

            decisionMemory ??

            new DecisionMemoryAdapter();

    }



    execute(

        command:

            MemoryCommandContract

    ): unknown {



        switch(command.type) {


            case "STATUS":

                return {


                    experienceCount:

                        this.store.count(),


                    status:

                        "ACTIVE"

                };



            case "HISTORY":

                return this.store.getLatest(

                    command.limit ?? 10

                );



            case "PATTERNS":

                return {


                    message:

                        "Pattern query ready",


                    timestamp:

                        Date.now()

                };



            case "INSIGHTS":

                return this.decisionMemory.getDecisions();



            default:

                return null;

        }

    }

}