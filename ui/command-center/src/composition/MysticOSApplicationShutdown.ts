export interface MysticOSApplicationShutdownDependencies {
    waitForInitialization: () => Promise<void>;
    deactivateGenesis: () => Promise<void>;
    shutdownKernel: () => Promise<void>;
}

/**
 * Coordinates application shutdown in dependency order.
 *
 * Every stage is attempted even if an earlier stage fails. The first
 * failure is rethrown after all cleanup stages have been attempted.
 * Concurrent callers share one in-flight shutdown operation.
 */
export function createMysticOSApplicationShutdown(
    dependencies: MysticOSApplicationShutdownDependencies,
): () => Promise<void> {
    let inFlight: Promise<void> | null = null;
    let completed = false;

    return function shutdown(): Promise<void> {
        if (completed) {
            return Promise.resolve();
        }

        if (inFlight) {
            return inFlight;
        }

        const operation = (async () => {
            let failed = false;
            let firstError: unknown;

            const attempt = async (action: () => Promise<void>) => {
                try {
                    await action();
                } catch (error) {
                    if (!failed) {
                        failed = true;
                        firstError = error;
                    }
                }
            };

            await attempt(dependencies.waitForInitialization);
            await attempt(dependencies.deactivateGenesis);
            await attempt(dependencies.shutdownKernel);

            if (failed) {
                throw firstError;
            }

            completed = true;
        })();

        inFlight = operation.catch((error: unknown) => {
            inFlight = null;
            throw error;
        });

        return inFlight;
    };
}
