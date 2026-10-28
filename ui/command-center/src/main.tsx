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

// TEMP: WebGL context lifecycle diagnostics
if (typeof document !== "undefined") {
    const logWebGLContext = (event: Event) => {
        const target = event.target;

        if (!(target instanceof HTMLCanvasElement)) {
            return;
        }

        console.warn("[WEBGL LIFECYCLE]", {
            type: event.type,
            realityCanvas:
                target.getAttribute("data-reality-3d-canvas"),
            ready:
                target.getAttribute("data-reality-3d-ready"),
            connected: target.isConnected,
            width: target.width,
            height: target.height,
            time: new Date().toISOString(),
        });
    };

    document.addEventListener(
        "webglcontextlost",
        logWebGLContext,
        true
    );

    document.addEventListener(
        "webglcontextrestored",
        logWebGLContext,
        true
    );
}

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



    await GenesisBoot();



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
