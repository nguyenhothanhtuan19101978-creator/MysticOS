interface Props {

    active:boolean;

}



export function MysticOSRealmPortalGlow({

    active

}:Props){


    if(!active){

        return null;

    }


    return (

        <div

            data-portal-glow="true"

            style={{

                position:"absolute",

                inset:"15%",

                borderRadius:"50%",

                background:

                `
                radial-gradient(
                    circle,
                    rgba(255,215,120,0.45),
                    rgba(80,120,255,0.18),
                    transparent 70%
                )
                `,

                filter:
                    "blur(24px)",

                pointerEvents:
                    "none"

            }}

        />

    );

}