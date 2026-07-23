import type { SemanticContext } from "./ContextTypes";

class ContextRegistry {

    private current?: SemanticContext;

    set(context: SemanticContext): void {

        this.current = context;

    }

    get(): SemanticContext | undefined {

        return this.current;

    }

}

export const contextRegistry =
    new ContextRegistry();