export function TempleAtmosphere(){

    return (

        <div

            style={{

                position:"absolute",

                inset:0,

                pointerEvents:"none",


                background:

                `
                radial-gradient(
                    circle at center,
                    rgba(255,215,0,0.12),
                    transparent 35%
                ),

                radial-gradient(
                    circle at top,
                    rgba(80,120,255,0.18),
                    transparent 50%
                )
                `,


                opacity:0.9

            }}

        />

    );

}