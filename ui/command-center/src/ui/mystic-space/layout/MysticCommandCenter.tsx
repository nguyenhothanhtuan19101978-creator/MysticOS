import {

    MysticCommandSpace

}
from "./MysticCommandSpace";


import {

    MysticLegacyBridge

}
from "../surface/MysticLegacyBridge";



interface Props {


    legacy?:

        React.ReactNode;

}



export function MysticCommandCenter({

    legacy

}:Props){



    return (

        <main


            data-mystic-command-center="spatial"


        >


            <MysticCommandSpace />



            <MysticLegacyBridge

                enabled={false}

            >

                {legacy}


            </MysticLegacyBridge>


        </main>

    );

}