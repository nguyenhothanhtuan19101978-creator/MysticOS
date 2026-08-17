/**
 * MysticOS Spatial Debug Overlay
 *
 * Runtime visual layer inspection.
 *
 * DEBUG ONLY
 */


const layers = [

    {
        id:"reality-runtime",
        label:"REALITY 3D",
        z:0
    },

    {
        id:"spatial-world",
        label:"SPATIAL WORLD",
        z:10
    },

    {
        id:"visual-identity",
        label:"VISUAL IDENTITY",
        z:20
    },

    {
        id:"temple-core",
        label:"TEMPLE CORE",
        z:30
    },

    {
        id:"command-surface",
        label:"COMMAND SURFACE",
        z:40
    }

];



export function MysticOSSpatialDebugOverlay(){


    return (

        <>

        {
            layers.map(layer => (

                <div

                    key={layer.id}

                    data-debug-layer={
                        layer.id
                    }

                    style={{

                        position:"absolute",

                        inset:"20px",

                        zIndex:
                            1000 + layer.z,

                        pointerEvents:
                            "none",

                        border:
                            "1px dashed rgba(255,255,255,0.35)",

                        display:"flex",

                        alignItems:"flex-start",

                        justifyContent:"flex-start"

                    }}

                >

                    <span

                        style={{

                            padding:"6px 12px",

                            background:
                                "rgba(0,0,0,0.45)",

                            color:"#fff",

                            fontSize:"12px"

                        }}

                    >

                        {layer.label}

                        {" "}
                        Z:{layer.z}

                    </span>


                </div>

            ))

        }

        </>

    );

}
