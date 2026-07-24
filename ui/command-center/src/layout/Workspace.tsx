// src/layout/Workspace.tsx


import {
    SpatialHUD
} from "../features/spatial/components";


import {
    useNavigation
} from "../core/navigation/NavigationContext";


import {
    SceneLoader
} from "../core/navigation/SceneLoader";



export default function Workspace(){



    const {
        currentScene
    } = useNavigation();





    return (

        <div

            style={{

                width:"100%",

                height:"100vh",

                position:"relative",

                overflow:"hidden"

            }}

        >



            <main

                style={{

                    width:"100%",

                    height:"100%"

                }}

            >


                <SceneLoader
                    scene={currentScene}
                />


            </main>




            <SpatialHUD />



        </div>

    );

}