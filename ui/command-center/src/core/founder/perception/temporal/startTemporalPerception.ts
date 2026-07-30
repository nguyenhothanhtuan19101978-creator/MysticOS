import {
    mysticEyeUnifiedPerceptionHub
}
from "../MysticEyeUnifiedPerceptionHub";


import {
    TemporalPerceptionRuntime
}
from "./TemporalPerceptionRuntime";



export const temporalPerceptionRuntime =
    new TemporalPerceptionRuntime(

        mysticEyeUnifiedPerceptionHub

    );




export function StartTemporalPerception(){

    temporalPerceptionRuntime.start();

}
