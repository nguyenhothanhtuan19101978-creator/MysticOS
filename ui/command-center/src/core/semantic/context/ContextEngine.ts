import { contextRegistry } from "./ContextRegistry";
import type { SemanticContext } from "./ContextTypes";

export class ContextEngine {

    getCurrent(): SemanticContext | undefined {

        return contextRegistry.get();

    }

    setCurrent(context: SemanticContext): void {

        contextRegistry.set(context);

    }

}

export const contextEngine =
    new ContextEngine();