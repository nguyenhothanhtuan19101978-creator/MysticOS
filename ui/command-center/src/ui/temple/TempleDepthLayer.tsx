export function TempleDepthLayer(){

    return (

        <>


            <div

                style={{

                    position:"absolute",

                    inset:0,


                    background:

                    `
                    radial-gradient(
                        ellipse at center,
                        transparent 30%,
                        rgba(0,0,0,0.55) 90%
                    )
                    `,


                    pointerEvents:"none"

                }}

            />



            <div

                style={{

                    position:"absolute",

                    inset:0,


                    background:

                    `
                    linear-gradient(
                        180deg,
                        rgba(255,255,255,0.03),
                        transparent
                    )
                    `,


                    pointerEvents:"none"

                }}

            />



        </>

    );

}