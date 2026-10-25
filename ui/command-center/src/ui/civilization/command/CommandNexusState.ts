export type CommandNexusMode =
    | "AWAKENING"
    | "ACTIVE"
    | "SYNCING"
    | "TRAVEL_READY";


export interface CommandNexusState {

    mode: CommandNexusMode;

    intelligenceSync: boolean;

    runtimeSync: boolean;

    memorySync: boolean;

    founderIntentSync: boolean;

}


export const initialCommandNexusState:
CommandNexusState =
{
    mode:"ACTIVE",

    intelligenceSync:true,

    runtimeSync:true,

    memorySync:true,

    founderIntentSync:true
};