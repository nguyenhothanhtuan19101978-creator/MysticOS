import type {

    ExperienceMemoryContract

} from "./ExperienceMemoryContract";



export class ExperienceMemoryStore {



    private readonly memories:

        ExperienceMemoryContract[] = [];



    store(

        experience:

            ExperienceMemoryContract

    ): ExperienceMemoryContract {



        this.memories.push(

            experience

        );



        return experience;

    }



    findByAgent(

        sourceAgent:

            string

    ): ExperienceMemoryContract[] {



        return this.memories.filter(

            memory =>

                memory.sourceAgent === sourceAgent

        );

    }



    findByOutcome(

        outcome:

            ExperienceMemoryContract["outcome"]

    ): ExperienceMemoryContract[] {



        return this.memories.filter(

            memory =>

                memory.outcome === outcome

        );

    }



    getLatest(

        limit:

            number = 10

    ): ExperienceMemoryContract[] {



        return [

            ...this.memories

        ]

        .sort(

            (a, b) =>

                b.createdAt - a.createdAt

        )

        .slice(

            0,

            limit

        );

    }



    getAll():

        ExperienceMemoryContract[] {



        return [

            ...this.memories

        ];

    }



    count():

        number {


        return this.memories.length;

    }

}