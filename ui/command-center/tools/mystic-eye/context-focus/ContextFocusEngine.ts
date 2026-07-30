import type {
    ContextFocusSignal,
    FocusedContext
} from "./ContextFocusTypes";


export class ContextFocusEngine {

    focus(
        signal: ContextFocusSignal
    ): FocusedContext {

        return {
            source: signal.source,
            summary: signal.context,
            confidence: 0.5
        };
    }

}
