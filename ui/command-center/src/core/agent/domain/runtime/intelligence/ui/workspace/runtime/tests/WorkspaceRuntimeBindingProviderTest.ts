/**
 * MCK-UI-008.2
 *
 * Workspace Runtime Binding Provider Test
 */


import {
    WorkspaceRuntimeBindingProvider
}
from "../WorkspaceRuntimeBindingProvider";



const provider =
    new WorkspaceRuntimeBindingProvider({


        runtimeId:
            "runtime-intelligence-core",



        health:
            "healthy",



        observation:
            "active",



        confidence:
            0.99,



        evidenceCount:
            3,



        governance:
            "observing"


    });



const binding =
    provider.provide();



if (
    binding.runtimeId !==
    "runtime-intelligence-core"
) {

    throw new Error(
        "Runtime identity failed"
    );

}



if (
    binding.runtimeHealth !==
    "healthy"
) {

    throw new Error(
        "Health mapping failed"
    );

}



if (
    binding.evidenceCount !==
    3
) {

    throw new Error(
        "Evidence mapping failed"
    );

}



console.log(
    "WorkspaceRuntimeBindingProviderTest PASS",
    binding
);
