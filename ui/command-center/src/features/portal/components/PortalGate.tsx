import {
    portalEventHandler
}
from "../../../core/spatial";



interface Props {


    title:string;


    portalId:string;


}



export default function PortalGate(
{
    title,
    portalId

}:Props
){



    async function enter(){


        const result =

            await portalEventHandler
            .enterPortal(
                portalId
            );



        console.log(
            "🚪 Portal Travel Result:",
            result
        );


    }





    return (

        <div

        style={{

            display:"flex",

            flexDirection:"column",

            alignItems:"center",

            gap:20

        }}

        >



            <div

            style={{

                width:120,

                height:120,

                borderRadius:"50%",

                background:
                "radial-gradient(circle,#7df9ff,#304ffe,#000)",

                boxShadow:
                "0 0 40px #7df9ff"

            }}

            />



            <button

            onClick={enter}


            style={{

                padding:"12px 24px",

                borderRadius:20,

                cursor:"pointer"

            }}

            >

            🚪 Enter {title}

            </button>


        </div>

    );


}