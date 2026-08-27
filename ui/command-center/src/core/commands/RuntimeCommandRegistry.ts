// src/core/commands/RuntimeCommandRegistry.ts

export type RuntimeHandler = (
    payload?: unknown
) => unknown | Promise<unknown>;


class RuntimeCommandRegistry {

    private handlers:
        Map<string, RuntimeHandler>
        = new Map();


    register(
        id: string,
        handler: RuntimeHandler
    ): void {

        this.handlers.set(
            id,
            handler
        );

    }


    async execute(
        id: string,
        payload?: unknown
    ): Promise<unknown> {

        const handler =
            this.handlers.get(
                id
            );


        if(!handler){

            return false;

        }


        return await handler(
            payload
        );

    }


    has(
        id: string
    ): boolean {

        return this.handlers.has(
            id
        );

    }


    all(): string[] {

        return [
            ...this.handlers.keys()
        ];

    }


}


export const runtimeCommandRegistry =
    new RuntimeCommandRegistry();