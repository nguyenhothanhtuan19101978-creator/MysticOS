
import { Kernel } from "./Kernel";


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
        "🌌 MysticOS Bootstrap Starting..."
    );



    const kernel =
        Kernel.getInstance();






    console.log(
        "🌍 Register World Service"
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
        "🚪 Register Navigation Service"
    );



    kernel.register(

        new NavigationService(
            worldService
        )

    );








    console.log(
        "⚙ Register Runtime Service"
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
        "🧠 Register Intelligence Runtime"
    );



    kernel.register(

        new IntelligenceKernelBridge()

    );


console.log(
    "🧠 Register Intelligence Command Service"
);


const intelligenceCommandService =

    new IntelligenceCommandService();


kernel.register(

    intelligenceCommandService

);



console.log(
    "📊 Register Intelligence Observability Service"
);


kernel.register(

    createIntelligenceObservability(

        intelligenceCommandService
            .getTelemetryStore()

    )

);






    console.log(
        "👁 Start Mystic Eye Awareness Runtime"
    );



    mysticEyeAwarenessRuntimeConnector.start();







    console.log(
        "🔐 Start Security Runtime Listener"
    );



    securityRuntimeCoordinatorListener.start();








    console.log(
        "⚙ Starting MysticOS Kernel..."
    );



    await kernel.boot();








    console.log(
        "🌌 MysticOS Kernel ONLINE"
    );



    return kernel;


}

