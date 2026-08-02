
import { Kernel } from "./Kernel";

import { ConstitutionService } from "../constitution/ConstitutionService";


import {
    mysticEyeAwarenessRuntimeConnector
}
from "../founder/perception/startMysticEyeAwarenessRuntime";


import {
    RuntimeService,
    NavigationService,
    WorldService,
    setWorldService,
    setRuntimeService
} from "../services";


import {
    IntelligenceKernelBridge
}
from "../intelligence/kernel/IntelligenceKernelBridge";


import {
    securityRuntimeCoordinatorListener
}
from "../security/bridge/SecurityRuntimeCoordinatorListener";

import {
    IntelligenceCommandService
}
from "../intelligence/command/IntelligenceCommandService";

import {
    createIntelligenceObservability
}
from "../intelligence/observability/createIntelligenceObservability";




export async function bootstrap(): Promise<Kernel> {


    console.log(
        "ðŸŒŒ MysticOS Bootstrap Starting..."
    );



    const kernel =
        Kernel.getInstance();
    console.log(
        "🏛 Register Constitution Service"
    );


    kernel.register(

        new ConstitutionService()

    );







    console.log(
        "ðŸŒ Register World Service"
    );



    const worldService =
        new WorldService();



    setWorldService(
        worldService
    );



    kernel.register(
        worldService
    );








    console.log(
        "ðŸšª Register Navigation Service"
    );



    kernel.register(

        new NavigationService(
            worldService
        )

    );








    console.log(
        "âš™ Register Runtime Service"
    );



    const runtimeService =

        new RuntimeService(
            kernel
        );



    setRuntimeService(
        runtimeService
    );



    kernel.register(
        runtimeService
    );








    console.log(
        "ðŸ§  Register Intelligence Runtime"
    );



    kernel.register(

        new IntelligenceKernelBridge()

    );


console.log(
    "ðŸ§  Register Intelligence Command Service"
);


const intelligenceCommandService =

    new IntelligenceCommandService();


kernel.register(

    intelligenceCommandService

);



console.log(
    "ðŸ“Š Register Intelligence Observability Service"
);


kernel.register(

    createIntelligenceObservability(

        intelligenceCommandService
            .getTelemetryStore()

    )

);






    console.log(
        "ðŸ‘ Start Mystic Eye Awareness Runtime"
    );



    mysticEyeAwarenessRuntimeConnector.start();







    console.log(
        "ðŸ” Start Security Runtime Listener"
    );



    securityRuntimeCoordinatorListener.start();








    console.log(
        "âš™ Starting MysticOS Kernel..."
    );



    await kernel.boot();








    console.log(
        "ðŸŒŒ MysticOS Kernel ONLINE"
    );



    return kernel;


}




