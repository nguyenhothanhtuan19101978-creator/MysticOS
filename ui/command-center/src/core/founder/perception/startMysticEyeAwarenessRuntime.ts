import {
    MysticEyeAwarenessRuntimeConnector
}
from "./MysticEyeAwarenessRuntimeConnector";


import {
    founderAwarenessService
}
from "../awareness/startFounderAwareness";





export const mysticEyeAwarenessRuntimeConnector =

    new MysticEyeAwarenessRuntimeConnector(

        founderAwarenessService

    );
