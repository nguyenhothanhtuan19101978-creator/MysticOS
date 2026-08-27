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


export async function MysticOSRuntimeBootstrap(){

    if(initialized){
        return;
    }

    initialized = true;


    console.log(
        "🌌 MysticOS Runtime Bootstrap"
    );


    registerScenes();

    registerPortals();

    registerCouncil();

    registerAgents();

    registerDepartments();

    registerTasks();

    registerMemory();

    registerDecisions();

    registerIntelligence();

    registerSubscribers();

    registerExecutive();

    registerQueries();

    registerIntelligenceSpace();

    registerSceneComponents();

    startFounderCommandBinding();

    registerCommands();

    await bootCommunication();

    await bootstrap();

    await GenesisActivation();


    console.log(
        "🌌 MysticOS Runtime Ready"
    );
}