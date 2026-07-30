export interface AssistanceSuggestion {

    id:
        string;

    title:
        string;

    description:
        string;

    generatedAt:
        number;
}



export class FounderAssistanceSuggestionLayer {



    create(

        title:
            string,

        description:
            string

    ): AssistanceSuggestion {


        return {

            id:
                crypto.randomUUID(),

            title,

            description,

            generatedAt:
                Date.now()
        };
    }
}
