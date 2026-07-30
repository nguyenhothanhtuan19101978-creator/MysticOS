export class InsightValidationManager {


    validate(
        insight: unknown
    ) {


        return {

            insight,

            validated:
                true,

            confidence:
                0.5

        };

    }


}
