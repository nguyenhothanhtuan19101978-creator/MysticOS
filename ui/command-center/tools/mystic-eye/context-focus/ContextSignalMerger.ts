export class ContextSignalMerger {

    merge(signals: unknown[]) {

        return {
            signals,
            count: signals.length
        };

    }

}
