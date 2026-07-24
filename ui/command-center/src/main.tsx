// src/main.tsx

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";


// Core Bootstrap
import { bootstrap } from "./core/kernel/Bootstrap";


// React Providers
import {
    NavigationProvider
} from "./core/navigation/NavigationContext";

import {
    SpatialProvider
} from "./core/spatial/SpatialContext";


// Application
import App from "./App";


// Registries
import {
    registerScenes
} from "./scenes/registerScenes";

import {
    registerWorld
} from "./core/world/registerWorld";

import {
    registerPortals
}
from "./core/spatial/registerPortals";

import {
    registerIntelligenceSpace
} from "./core/world/registerIntelligenceSpace";

import {
    registerCouncil
} from "./core/ai/council/registerCouncil";

import {
    registerAgents
} from "./core/ai/registerAgents";

import {
    registerDepartments
} from "./core/ai/workforce/registerDepartments";

import {
    registerTasks
} from "./core/ai/tasks/registerTasks";

import {
    registerMemory
} from "./core/ai/memory/registerMemory";

import {
    registerDecisions
} from "./core/ai/decision/registerDecisions";

import {
    registerIntelligence
} from "./core/intelligence/registerIntelligence";

import {
    registerQueries
} from "./core/intelligence/query/registerQueries";

import {
    registerExecutive
} from "./core/intelligence/executive/registerExecutive";


// Runtime initialization
import {
    registerSceneComponents
} from "./core/runtime/registerSceneComponents";

import "./core/runtime/SceneController";

import { GenesisBoot } 
from "./core/BootSequence";


GenesisBoot();


async function startMysticOS(){


    console.log(
        "🌌 Starting MysticOS..."
    );



    /*
     * ==================================
     * Register Systems
     * ==================================
     */


    registerScenes();

    registerWorld();

    registerPortals();

    registerCouncil();

    registerAgents();

    registerDepartments();

    registerTasks();

    registerMemory();

    registerDecisions();

    registerIntelligence();

    registerExecutive();

    registerQueries();

    registerIntelligenceSpace();

    registerSceneComponents();



    /*
     * ==================================
     * Boot Kernel
     *
     * IMPORTANT:
     * Only ONE Kernel starts here
     * ==================================
     */


    await bootstrap();



    console.log(
        "🌌 MysticOS READY"
    );



    /*
     * ==================================
     * Render Application
     * ==================================
     */


    createRoot(
        document.getElementById("root")!
    )
    .render(

        <StrictMode>

            <NavigationProvider>

                <SpatialProvider>

                    <App />

                </SpatialProvider>

            </NavigationProvider>

        </StrictMode>

    );

}



startMysticOS();