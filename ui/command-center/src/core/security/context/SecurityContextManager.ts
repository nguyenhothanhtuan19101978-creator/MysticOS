import type {
    SecurityContext
} from "./SecurityContextTypes";

type SecurityContextListener = (context: SecurityContext | null) => void;

class SecurityContextManager {
    private context: SecurityContext | null = null;
    private readonly listeners = new Set<SecurityContextListener>();

    setContext(context: SecurityContext): void {
        this.context = context;
        this.notify();
    }

    getContext(): SecurityContext | null {
        return this.context;
    }

    clearContext(): void {
        this.context = null;
        this.notify();
    }

    hasContext(): boolean {
        return this.context !== null;
    }

    /**
     * Subscribe to context lifecycle changes. Listeners receive the context
     * only in memory; callers must independently validate all security fields.
     */
    subscribe(listener: SecurityContextListener): () => void {
        this.listeners.add(listener);
        return () => {
            this.listeners.delete(listener);
        };
    }

    private notify(): void {
        for (const listener of this.listeners) {
            try {
                listener(this.context);
            } catch (error) {
                console.error("[SecurityContextManager] Listener failed.", error);
            }
        }
    }
}

export const securityContextManager = new SecurityContextManager();
