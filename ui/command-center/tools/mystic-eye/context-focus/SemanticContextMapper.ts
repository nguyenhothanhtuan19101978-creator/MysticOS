export class SemanticContextMapper {


    map(context: unknown) {

        return {

            context,

            semantic:

                "mapped-context",

            confidence:

                0.5

        };

    }


}
