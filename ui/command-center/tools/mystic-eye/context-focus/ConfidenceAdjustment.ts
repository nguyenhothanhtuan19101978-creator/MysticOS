export class ConfidenceAdjustment {

    adjust(input: unknown) {

        return {
            ...input as object,
            confidence: 0.55
        };

    }

}
