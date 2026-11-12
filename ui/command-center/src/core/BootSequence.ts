import { securityContextManager } from "./security/context/SecurityContextManager";
// src/core/BootSequence.ts



import {
    councilAutonomousWorkRuntime
} from "./council/work/CouncilAutonomousWorkRuntime";

import {
    councilAutonomousActivation
} from "./council/work/CouncilAutonomousActivation";

import { councilWorkLoop } from "./council/work/CouncilWorkLoop";

import {
    productionCouncilObjectiveActivation
} from "./council/work/ProductionCouncilObjectiveActivation";

import {
    councilWorkIntentQueue,
    type CouncilWorkIntent
} from "./council/work/CouncilWorkIntentSource";

import {
    IndexedDbCouncilWorkIntentQueue
} from "./council/work/IndexedDbCouncilWorkIntentQueue";

import { IndexedDbCouncilWorkCheckpointStore } from "./council/work/IndexedDbCouncilWorkCheckpointStore";
import { BrowserLocalStorageCouncilWorkCheckpointStore } from "./council/work/BrowserLocalStorageCouncilWorkCheckpointStore";

import {
    ProductionDemandFormationBoundary
} from "./council/work/ProductionDemandFormationBoundary";

import {
    StrategicAwarenessDemandProducer
} from "./council/work/StrategicAwarenessDemandProducer";

import {
    strategicAwarenessSurfaceSignal
} from "./world/constitution/StrategicAwarenessSurfaceSignal";
import {
    runtimeService
}
from "./services";



import {
    cognitiveCoordinator
}
from "./cognitive";



import {
    intelligenceLoop
}
from "./intelligence";



import {
    ActivateAwareness
}
from "../companion/Awareness";



import {
    registerWorld
}
from "./world/registerWorld";



import {
    StartObserver
}
from "./runtime/SystemObserver";





export async function GenesisBoot(){

    console.log(
        "ðŸš€ MysticOS Genesis Boot Starting..."
    );



    try {


        console.log(
            "âš™ï¸ Initializing Runtime..."
        );


        if(
            runtimeService &&
            typeof runtimeService.initialize === "function"
        ){

            await runtimeService.initialize();

        }



        console.log(
            "ðŸŒŽ Registering World..."
        );


        if(
            typeof registerWorld === "function"
        ){

            registerWorld();

        }



        console.log(
            "ðŸ‘ Starting Observer..."
        );


        if(
            typeof StartObserver === "function"
        ){

            StartObserver();

        }



        console.log(
            "ðŸ§  Activating Awareness..."
        );


        if(
            typeof ActivateAwareness === "function"
        ){

            ActivateAwareness();

        }



        console.log(
            "ðŸ”® Starting Intelligence Loop..."
        );


        if(
            intelligenceLoop &&
            typeof intelligenceLoop.start === "function"
        ){

            intelligenceLoop.start();

        }



        console.log(
            "ðŸ§  Activating Cognitive Core..."
        );


        if(
            cognitiveCoordinator &&
            typeof cognitiveCoordinator.activate === "function"
        ){

            cognitiveCoordinator.activate();

        }



        console.log(
            "âœ¨ MysticOS Genesis Boot COMPLETE"
        );



        return {


            success:true,


            status:"ONLINE"


        };



    }

    catch(error){


        console.error(

            "âŒ MysticOS Boot Failed",

            error

        );



        return {


            success:false,


            status:"FAILED",


            error


        };


    }



}
type ProductionIntentQueue =
    | IndexedDbCouncilWorkIntentQueue
    | typeof councilWorkIntentQueue;

let productionIntentQueue: ProductionIntentQueue | undefined =
    import.meta.env.MODE === "test" ? councilWorkIntentQueue : undefined;

const productionIntentPublisher = {
    publish(intent: CouncilWorkIntent): Promise<boolean> {
        if (!productionIntentQueue) {
            return Promise.reject(new Error("[GENESIS] Durable Council intent queue has not been initialized"));
        }
        return Promise.resolve(productionIntentQueue.publish(intent)).catch((error) => {
            console.error("[GENESIS] Failed to persist production Council intent.", error);
            throw error;
        });
    },
};

export const strategicAwarenessDemandProducer =
    new StrategicAwarenessDemandProducer(
        strategicAwarenessSurfaceSignal,
        new ProductionDemandFormationBoundary(),
        productionIntentPublisher,
    );

export async function GenesisActivation(): Promise<{ success: boolean }> {
    const context = securityContextManager.getContext();

    const authorized =
        context !== null &&
        context.status === "VALID" &&
        context.authentication.status === "AUTHENTICATED" &&
        context.session.status === "ACTIVE" &&
        context.authorization.capabilities.includes("EVIDENCE_READ");

    if (!authorized) {
        throw new Error(
            "[GENESIS] Council activation denied: valid Founder security context required",
        );
    }

    let runtimeStartAttempted = false;
    let producerStartAttempted = false;

    try {
        if (!productionIntentQueue) {
            if (globalThis.indexedDB) {
                const durableQueue = new IndexedDbCouncilWorkIntentQueue();
                // Force database open and schema validation before declaring boot successful.
                await durableQueue.size();
                productionIntentQueue = durableQueue;
            } else if (import.meta.env.MODE === "test") {
                // Test-only adapter; production never silently falls back to volatile storage.
                productionIntentQueue = councilWorkIntentQueue;
            } else {
                throw new Error("IndexedDB is unavailable; production Council Work cannot start without durable intent storage");
            }
        }

        if (productionIntentQueue instanceof IndexedDbCouncilWorkIntentQueue) {
            councilWorkLoop.setCheckpointStore(
                new IndexedDbCouncilWorkCheckpointStore(
                    productionIntentQueue,
                    undefined,
                    new BrowserLocalStorageCouncilWorkCheckpointStore({
                        getItem: (key) => window.localStorage.getItem(key),
                        setItem: (key, value) => window.localStorage.setItem(key, value),
                    }),
                ),
            );
        }

        councilAutonomousActivation.setIntentSource(productionIntentQueue);
        councilAutonomousWorkRuntime.setIntentSource(productionIntentQueue);

        runtimeStartAttempted = true;
        await councilAutonomousWorkRuntime.start();

        producerStartAttempted = true;
        strategicAwarenessDemandProducer.start();

        productionCouncilObjectiveActivation.start();

        return { success: true };
    } catch (activationError) {
        try {
            await strategicAwarenessDemandProducer.stopAndDrain();
        } catch (cleanupError) {
            console.error(
                "[GENESIS] Failed to drain Strategic Awareness Demand Producer after activation failure",
                cleanupError,
            );
        }

        try {
            productionCouncilObjectiveActivation.reset();
        } catch (cleanupError) {
            console.error(
                "[GENESIS] Failed to reset production Council objective after activation failure",
                cleanupError,
            );
        }

        if (runtimeStartAttempted) {
            try {
                await councilAutonomousWorkRuntime.stopAndDrain();
            } catch (cleanupError) {
                console.error(
                    "[GENESIS] Failed to drain Council runtime after activation failure",
                    cleanupError,
                );
            }
        }

        throw activationError;
    }
}

export async function GenesisDeactivation(): Promise<void> {
    let cleanupFailed = false;
    let firstCleanupError: unknown;

    try {
        await strategicAwarenessDemandProducer.stopAndDrain();
    } catch (error) {
        cleanupFailed = true;
        firstCleanupError = error;
    }

    try {
        productionCouncilObjectiveActivation.reset();
    } catch (error) {
        if (!cleanupFailed) {
            cleanupFailed = true;
            firstCleanupError = error;
        }
    }

    try {
        await councilAutonomousWorkRuntime.stopAndDrain();
    } catch (error) {
        if (!cleanupFailed) {
            cleanupFailed = true;
            firstCleanupError = error;
        }
    }

    if (cleanupFailed) {
        throw firstCleanupError;
    }
}
