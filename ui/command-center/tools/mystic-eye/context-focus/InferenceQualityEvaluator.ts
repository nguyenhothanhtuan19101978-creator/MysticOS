export interface InferenceQuality {

    quality: number;

    confidence: number;

}


export class InferenceQualityEvaluator {


    evaluate(
        inference: unknown
    ): InferenceQuality {
        void inference;


        return {

            quality:
                0.5,

            confidence:
                0.5

        };

    }


}
