import {
    MysticOSFace
} from "./ui/face/MysticOSFace";


import {
    useKernelStatus
} from "./hooks/useKernelStatus";


import {
    MysticOSWorldComposition
} from "./ui/mystic-space/layout/MysticOSWorldComposition";


import {
    LivingRealityRuntime
} from "./ui/mystic-space/reality/LivingRealityRuntime";


import {
    FaceWorldSurface
} from "./ui/face/world/FaceWorldSurface";


import {
    FacePresenceSurface
} from "./ui/face/presence/FacePresenceSurface";


import {
    FaceStatusSurface
} from "./ui/face/status/FaceStatusSurface";


function App() {

    const status =
        useKernelStatus();


    const statusState =
        status.health === "CRITICAL"
            ? "CRITICAL"
            : status.health === "DEGRADED"
                ? "DEGRADED"
                : status.online
                    ? "READY"
                    : "UNKNOWN";


    const statusValue =
        status.online
            ? `${status.health} · ${status.lifecycle}`
            : "SYSTEM OFFLINE";


    return (

        <MysticOSFace>

            <FaceWorldSurface>

                <LivingRealityRuntime>

                    <div
                        style={{

                            width:
                                "100%",

                            height:
                                "100%",

                            overflow:
                                "hidden",

                            position:
                                "relative",

                            perspective:
                                "1200px",

                            transformStyle:
                                "preserve-3d"

                        }}
                    >

                        <MysticOSWorldComposition
                            status={status}
                        />

                    </div>

                </LivingRealityRuntime>

            </FaceWorldSurface>


            <FacePresenceSurface>

                <span>
                    {status.lifecycle}
                </span>

            </FacePresenceSurface>


            <FaceStatusSurface
                state={statusState}
            >

                {statusValue}

            </FaceStatusSurface>

        </MysticOSFace>

    );

}


export default App;