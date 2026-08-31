import {
    bootstrap
} from "../kernel/Bootstrap";

import {
    bootCommunication
} from "../kernel/boot/bootCommunication";

import {
    GenesisActivation
} from "../BootSequence";

import {
    registerScenes
} from "../../scenes/registerScenes";

import {
    registerPortals
} from "../spatial/registerPortals";

import {
    registerIntelligenceSpace
} from "../world/registerIntelligenceSpace";

import {
    registerCouncil
} from "../ai/council/registerCouncil";

import {
    registerAgents
} from "../ai/registerAgents";

import {
    registerDepartments
} from "../ai/workforce/registerDepartments";

import {
    registerTasks
} from "../ai/tasks/registerTasks";

import {
    registerMemory
} from "../ai/memory/registerMemory";

import {
    registerDecisions
} from "../ai/decision/registerDecisions";

import {
    registerIntelligence
} from "./../intelligence/registerIntelligence";

import {
    registerQueries
} from "../intelligence/query/registerQueries";

import {
    registerExecutive
} from "../intelligence/executive/registerExecutive";

import {
    registerSubscribers
} from "../intelligence/subscribers/registerSubscribers";

import {
    startFounderCommandBinding
} from "../founder/runtime/startFounderCommandBinding";

import {
    registerSceneComponents
} from "./registerSceneComponents";

import {
    registerCommands
} from "../commands/registerCommands";


let initialized = false;

let initializing:
    Promise<void> | null =
    null;


export async function MysticOSRuntimeBootstrap():
    Promise<void> {


    console.log(
        "[MYSTICOS-BOOT] START",
    );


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
                "[MYSTICOS-BOOT] bootCommunication",
            );

            await bootCommunication();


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
                "[MYSTICOS-BOOT] bootstrap",
            );

            await bootstrap();


            /*
             * ====================================================
             * GENESIS ACTIVATION
             * ====================================================
             */

            console.log(
                "[MYSTICOS-BOOT] GenesisActivation",
            );

            await GenesisActivation();


            /*
             * ====================================================
             * SUCCESS
             *
             * IMPORTANT:
             * initialized is set only AFTER every bootstrap stage
             * has completed successfully.
             * ====================================================
             */

            initialized =
                true;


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