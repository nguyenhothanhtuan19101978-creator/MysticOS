import {
    FounderPresenceRuntime
}
from "./FounderPresenceRuntime";


const runtime =
    new FounderPresenceRuntime();



export function useFounderPresence(){


    return runtime.getState();


}