export interface PreparedAssistanceContext {

    suggestionId:
        string;

    resources:
        unknown[];

    preparedAt:
        number;
}



export class FounderAssistancePreparationLayer {



    prepare(

        suggestionId:
            string,

        resources:
            unknown[] = []

    ): PreparedAssistanceContext {


        return {

            suggestionId,

            resources,

            preparedAt:
                Date.now()
        };
    }
}
