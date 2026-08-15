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
    FaceVisualCompositionSurface
} from "./ui/face/composition/integration/ui/FaceVisualCompositionSurface";


function App() {

    const status =
        useKernelStatus();


    return (

        <FaceVisualCompositionSurface>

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

        </FaceVisualCompositionSurface>

    );

}


export default App;