// src/App.tsx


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



function App() {


    const status = useKernelStatus();



    return (


        <MysticOSFace>


            <LivingRealityRuntime>



                <div

                    style={{

                        width:"100%",


                        height:"100vh",


                        overflow:"hidden",


                        position:"relative",


                        perspective:"1200px",


                        transformStyle:"preserve-3d"


                    }}

                >



                    <MysticOSWorldComposition

                        status={status}

                    />



                </div>



            </LivingRealityRuntime>



        </MysticOSFace>


    );


}



export default App;