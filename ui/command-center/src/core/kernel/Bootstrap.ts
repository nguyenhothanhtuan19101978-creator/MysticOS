// src/core/kernel/Bootstrap.ts


import { Kernel } from "./Kernel";


import { ConstitutionService } from "../constitution/ConstitutionService";


import {
    ConstitutionQueryService
}
from "../constitution/ConstitutionQueryService";


import {
    ConstitutionObservationBridge
}
from "../constitution/ConstitutionObservationBridge";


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


import {
    ConstitutionEventBridge
}
from "../constitution/ConstitutionEventBridge";


import {
    createRuntimeHealingKernelService
}
from "../runtime/createRuntimeHealingKernelService";







export async function bootstrap(): Promise<Kernel> {



    console.log(
        "🌌 MysticOS Bootstrap Starting..."
    );





    const kernel =
        Kernel.getInstance();







    console.log(
        "🏛 Register Constitution Service"
    );



    const constitutionEventBridge =
        new ConstitutionEventBridge();




    const constitutionService =
        new ConstitutionService();




    kernel.register(

        constitutionService

    );





    const constitutionQueryService =

        new ConstitutionQueryService(

            constitutionService

        );





    const constitutionObservationBridge =

        new ConstitutionObservationBridge(

            constitutionQueryService

        );





    constitutionEventBridge.start(

        constitutionService.audit

    );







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
        "⚙️ Register Runtime Service"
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








    /*
     *
     * Runtime Healing Intelligence
     *
     * Kernel Managed Service
     *
     */


    console.log(
        "🩹 Register Runtime Healing Intelligence"
    );



    const runtimeHealingService =

        createRuntimeHealingKernelService();




    kernel.register(

        runtimeHealingService

    );









    console.log(
        "🧠 Register Intelligence Command Service"
    );



    const intelligenceCommandService =

        new IntelligenceCommandService(


            constitutionObservationBridge,


            constitutionQueryService


        );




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
        "⚙️ Starting MysticOS Kernel..."
    );



    await kernel.boot();









    console.log(
        "🌌 MysticOS Kernel ONLINE"
    );




    return kernel;


}