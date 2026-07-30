import {
    AwarenessPipelineRuntime
}
from "./AwarenessPipelineRuntime";



export const awarenessPipelineRuntime =
    new AwarenessPipelineRuntime();




export function StartAwarenessPipelineRuntime(){

    awarenessPipelineRuntime.start();

}
