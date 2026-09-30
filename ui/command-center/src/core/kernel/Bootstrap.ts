/**
 * MysticOS Kernel Bootstrap
 *
 * Runtime initialization composition root.
 *
 * Responsibilities:
 * - Register core services
 * - Start runtime listeners
 * - Activate infrastructure observers
 *
 * MUST NOT contain:
 * - domain logic
 * - execution logic
 * - healing decisions
 */



import { Kernel } from "./Kernel";

import {
    securityContextManager
} from "../security/context/SecurityContextManager";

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
    FounderRuntimeBootstrap
}
from "../founder/runtime/FounderRuntimeBootstrap";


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


import {
    RuntimeObservabilityEventCollector
}
from "../runtime/observability/RuntimeObservabilityEventCollector";

import {
    securityGuard
} from "./SecurityGuard";

import "../commands/handlers/RuntimeCommandHandlers";
import "../commands/handlers/RuntimeHealingCommandHandlers";

import {
    registerCommands
} from "../commands/registerCommands";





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


registerCommands();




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









    /*
     *
     * Runtime Observability Evidence Pipeline
     *
     * Infrastructure Observer
     *
     */





    console.log(
        "📡 Start Runtime Observability Collector"
    );





    const runtimeObservabilityCollector =

        new RuntimeObservabilityEventCollector();





    runtimeObservabilityCollector.start();









   console.log(
    "👑 Start Founder Runtime"
);

FounderRuntimeBootstrap.initialize();







    console.log(
        "🔐 Start Security Runtime Listener"
    );





    securityRuntimeCoordinatorListener.start();









    console.log(
        "⚙️ Starting MysticOS Kernel..."
    );





    await kernel.boot();


if (!securityContextManager.hasContext()) {
    securityGuard.bootstrap();
}






    console.log(
        "🌌 MysticOS Kernel ONLINE"
    );





    return kernel;


}