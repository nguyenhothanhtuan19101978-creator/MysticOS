import type {
    SecurityContext
} from "./SecurityContextTypes";


class SecurityContextManager {


    private context:
        SecurityContext | null =
        null;


    setContext(
        context: SecurityContext
    ): void {

        this.context =
            context;

    }


    getContext():
        SecurityContext | null {

        return this.context;

    }


    clearContext(): void {

        this.context =
            null;

    }


    hasContext(): boolean {

        return this.context !== null;

    }

}


export const securityContextManager =
    new SecurityContextManager();