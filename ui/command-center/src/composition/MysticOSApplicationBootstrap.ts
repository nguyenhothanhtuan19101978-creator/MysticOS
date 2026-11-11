import {
    bootstrap
} from "../core/kernel/Bootstrap";

import { operationalAssignmentRuntime } from "../core/integration/excel/operation/OperationalAssignmentApplicationRuntime";

import {
    bootCommunication
} from "../core/kernel/boot/bootCommunication";


import {
    HttpCouncilBicanhRealityProofVerificationProvider
} from "../core/bicanh/evidence/verification/HttpCouncilBicanhRealityProofVerificationProvider.js";

import {
    GenesisActivation,
    GenesisDeactivation
} from "../core/BootSequence";

import { Kernel } from "../core/kernel/Kernel";

import {
    createMysticOSApplicationShutdown
} from "./MysticOSApplicationShutdown";

import {
    registerScenes
} from "../scenes/registerScenes";

import {
    registerPortals
} from "../core/spatial/registerPortals";

import {
    registerIntelligenceSpace
} from "../core/world/registerIntelligenceSpace";

import {
    registerCouncil
} from "../core/ai/council/registerCouncil";

import {
    registerAgents
} from "../core/ai/registerAgents";

import {
    registerDepartments
} from "../core/ai/workforce/registerDepartments";

import {
    registerTasks
} from "../core/ai/tasks/registerTasks";

import {
    registerMemory
} from "../core/ai/memory/registerMemory";

import {
    registerDecisions
} from "../core/ai/decision/registerDecisions";

import {
    registerIntelligence
} from "../core/intelligence/registerIntelligence";

import {
    registerQueries
} from "../core/intelligence/query/registerQueries";

import {
    registerExecutive
} from "../core/intelligence/executive/registerExecutive";

import {
    registerSubscribers
} from "../core/intelligence/subscribers/registerSubscribers";

import {
    startFounderCommandBinding
} from "../core/founder/runtime/startFounderCommandBinding";

import {
    registerSceneComponents
} from "./registerSceneComponents";

import {
    registerCommands
} from "../core/commands/registerCommands";
import { FounderAuthenticationRuntime } from "../core/security/authentication/FounderAuthenticationRuntime";
import { LocalFounderAuthenticationSource } from "../core/security/authentication/LocalFounderAuthenticationSource";

let initialized = false;

let initializing:
    Promise<void> | null =
    null;

let applicationKernel: Kernel | null = null;
let applicationShuttingDown = false;
let applicationShutdownComplete = false;
let applicationShutdownPromise: Promise<void> | null = null;

const shutdownLifecycle =
    createMysticOSApplicationShutdown({
        waitForInitialization: async () => {
            if (initializing) {
                await initializing;
            }
        },
        deactivateGenesis: GenesisDeactivation,
        shutdownKernel: async () => {
            if (applicationKernel) {
                await applicationKernel.shutdown();
            }
        },
    });


export async function MysticOSApplicationBootstrap():
    Promise<void> {


    console.log(
        "[MYSTICOS-BOOT] START",
    );

    if (applicationShuttingDown || applicationShutdownComplete) {
        throw new Error(
            "[MYSTICOS-BOOT] Application cannot bootstrap after shutdown has started",
        );
    }


    /*
     * ============================================================
     * ALREADY INITIALIZED
     * ============================================================
     */

    if (initialized) {

        console.log(
            "[MYSTICOS-BOOT] ALREADY_INITIALIZED",
        );

        return;

    }


    /*
     * ============================================================
     * INITIALIZATION ALREADY IN PROGRESS
     *
     * Prevent concurrent bootstrap calls from executing
     * registration logic multiple times.
     * ============================================================
     */

    if (initializing) {

        console.log(
            "[MYSTICOS-BOOT] WAITING_FOR_INITIALIZATION",
        );

        return initializing;

    }


    /*
     * ============================================================
     * CREATE SINGLE INITIALIZATION PROMISE
     * ============================================================
     */

    initializing =
        (async () => {


            /*
             * ====================================================
             * SCENES
             * ====================================================
             */

            console.log(
                "[MYSTICOS-BOOT] registerScenes",
            );

            registerScenes();

            // Initialize the single application-scoped Operational Assignment runtime.
            void operationalAssignmentRuntime;


            /*
             * ====================================================
             * SPATIAL PORTALS
             * ====================================================
             */

            console.log(
                "[MYSTICOS-BOOT] registerPortals",
            );

            registerPortals();


            /*
             * ====================================================
             * COUNCIL
             * ====================================================
             */

            console.log(
                "[MYSTICOS-BOOT] registerCouncil",
            );

            registerCouncil();


            /*
             * ====================================================
             * AGENTS
             * ====================================================
             */

            console.log(
                "[MYSTICOS-BOOT] registerAgents",
            );

            registerAgents();


            /*
             * ====================================================
             * DEPARTMENTS
             * ====================================================
             */

            console.log(
                "[MYSTICOS-BOOT] registerDepartments",
            );

            registerDepartments();


            /*
             * ====================================================
             * TASKS
             * ====================================================
             */

            console.log(
                "[MYSTICOS-BOOT] registerTasks",
            );

            registerTasks();


            /*
             * ====================================================
             * MEMORY
             * ====================================================
             */

            console.log(
                "[MYSTICOS-BOOT] registerMemory",
            );

            registerMemory();


            /*
             * ====================================================
             * DECISIONS
             * ====================================================
             */

            console.log(
                "[MYSTICOS-BOOT] registerDecisions",
            );

            registerDecisions();


            /*
             * ====================================================
             * INTELLIGENCE
             * ====================================================
             */

            console.log(
                "[MYSTICOS-BOOT] registerIntelligence",
            );

            registerIntelligence();


            /*
             * ====================================================
             * INTELLIGENCE SUBSCRIBERS
             * ====================================================
             */

            console.log(
                "[MYSTICOS-BOOT] registerSubscribers",
            );

            registerSubscribers();


            /*
             * ====================================================
             * EXECUTIVE
             * ====================================================
             */

            console.log(
                "[MYSTICOS-BOOT] registerExecutive",
            );

            registerExecutive();


            /*
             * ====================================================
             * QUERY REGISTRATION
             * ====================================================
             */

            console.log(
                "[MYSTICOS-BOOT] registerQueries",
            );

            registerQueries();


            /*
             * ====================================================
             * INTELLIGENCE SPACE
             * ====================================================
             */

            console.log(
                "[MYSTICOS-BOOT] registerIntelligenceSpace",
            );

            registerIntelligenceSpace();


            /*
             * ====================================================
             * SCENE COMPONENTS
             * ====================================================
             */

            console.log(
                "[MYSTICOS-BOOT] registerSceneComponents",
            );

            registerSceneComponents();


            /*
             * ====================================================
             * FOUNDER COMMAND BINDING
             * ====================================================
             */

            console.log(
                "[MYSTICOS-BOOT] startFounderCommandBinding",
            );

            startFounderCommandBinding();


            /*
             * ====================================================
             * COMMANDS
             * ====================================================
             */

            console.log(
                "[MYSTICOS-BOOT] registerCommands",
            );

            registerCommands();


            /*
             * ====================================================
             * COMMUNICATION
             *
             * This must execute before the runtime is considered
             * ready because it creates the Council consultation
             * browser bridge.
             * ====================================================
             */
 console.log(
    "[MYSTICOS-BOOT] AUTH-GATE",
    {
        dev: import.meta.env.DEV,
        mode: import.meta.env.MODE,
    },
);
            if (import.meta.env.DEV) {
    console.log("[MYSTICOS-BOOT] local founder authentication");

    const localFounderAuthenticationRuntime =
        new FounderAuthenticationRuntime(
            new LocalFounderAuthenticationSource(),
        );

    const authentication =
        await localFounderAuthenticationRuntime.activate();

    console.log(
        "[MYSTICOS-BOOT] founder authentication",
        authentication,
    );

    if (!authentication.success) {
        throw new Error(
            `Founder authentication failed: ${authentication.reason}`,
        );
    }
}
            console.log(
    "[MYSTICOS-BOOT] bootCommunication START",
    Date.now(),
);


const realityProofDevBridgeEnabled =
    import.meta.env.DEV &&
    import.meta.env.VITE_MYSTICOS_REALITY_PROOF_DEV_BRIDGE === "true";

const realityProofServerBridgeEnabled =
    import.meta.env.PROD &&
    import.meta.env.VITE_MYSTICOS_REALITY_PROOF_SERVER_BRIDGE === "true";

if (realityProofDevBridgeEnabled || realityProofServerBridgeEnabled) {
    console.info(
        "[MYSTICOS-BOOT] Reality Proof HTTP bridge enabled",
        {
            environment: import.meta.env.MODE,
            bridge: realityProofDevBridgeEnabled ? "development" : "server",
        },
    );

    const realityProofProvider =
        new HttpCouncilBicanhRealityProofVerificationProvider();

    await bootCommunication(
        undefined,
        undefined,
        undefined,
        undefined,
        realityProofProvider,
    );
} else {
    // Preserve the existing default fail-closed behavior.
    await bootCommunication();
}

console.log(
    "[MYSTICOS-BOOT] bootCommunication DONE",
    Date.now(),
);

            /*
             * ====================================================
             * COUNCIL BRIDGE VERIFICATION
             *
             * Browser-side bridge:
             *
             * window.__MYSTICOS_COUNCIL_CONSULT__
             * ====================================================
             */

            if (
                typeof window !== "undefined"
            ) {

                console.log(
                    "[MYSTICOS-BOOT] CONSULT_BRIDGE",
                    typeof window
                        .__MYSTICOS_COUNCIL_CONSULT__,
                );

            } else {

                console.log(
                    "[MYSTICOS-BOOT] CONSULT_BRIDGE",
                    "NO_WINDOW",
                );

            }


            /*
             * ====================================================
             * CORE KERNEL BOOTSTRAP
             * ====================================================
             */

            console.log(
    "[MYSTICOS-BOOT] bootstrap START",
    Date.now(),
);

applicationKernel = Kernel.getInstance();
await bootstrap();

console.log(
    "[MYSTICOS-BOOT] bootstrap DONE",
    Date.now(),
);

            /*
             * ====================================================
             * GENESIS ACTIVATION
             * ====================================================
             */

           console.log(
    "[MYSTICOS-BOOT] GenesisActivation START",
    Date.now(),
);

await GenesisActivation();

console.log(
    "[MYSTICOS-BOOT] GenesisActivation DONE",
    Date.now(),
);

            /*
             * ====================================================
             * SUCCESS
             *
             * IMPORTANT:
             * initialized is set only AFTER every bootstrap stage
             * has completed successfully.
             * ====================================================
             */

            initialized = true;

            console.log(
                "[MYSTICOS-BOOT] READY",
            );

        })();


    /*
     * ============================================================
     * INITIALIZATION RESULT
     * ============================================================
     */

    try {

        await initializing;

    } catch (error) {


        /*
         * ========================================================
         * FAILED INITIALIZATION MUST BE RETRYABLE
         * ========================================================
         */

        initialized =
            false;

        initializing =
            null;


        console.error(
            "[MYSTICOS-BOOT] FAILED",
            error,
        );


        throw error;

    }

}


export function MysticOSApplicationShutdown(): Promise<void> {
    if (applicationShutdownComplete) {
        return Promise.resolve();
    }

    if (applicationShutdownPromise) {
        return applicationShutdownPromise;
    }

    applicationShuttingDown = true;

    applicationShutdownPromise = (async () => {
        try {
            await shutdownLifecycle();
            applicationShutdownComplete = true;
            initialized = false;
            initializing = null;
        } finally {
            applicationShuttingDown = false;

            if (!applicationShutdownComplete) {
                applicationShutdownPromise = null;
            }
        }
    })();

    return applicationShutdownPromise;
}
