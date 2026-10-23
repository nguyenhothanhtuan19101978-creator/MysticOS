import {
    useState
}
from "react";


import {
    surfaceRegistry
}
from "./SurfaceRegistry";



export function SurfaceRouter(){


    const [active,setActive] =
        useState("command");


    const surface =
        surfaceRegistry.get(active);



    if(!surface){

        return null;

    }



    return (

        <>

            <nav>

                {
                    surfaceRegistry
                    .list()
                    .map(item=>(

                        <button

                            key={item.id}

                            onClick={()=>
                                setActive(item.id)
                            }

                        >

                            {item.title}

                        </button>

                    ))
                }


            </nav>


            {

                surface.render()

            }


        </>

    );

}