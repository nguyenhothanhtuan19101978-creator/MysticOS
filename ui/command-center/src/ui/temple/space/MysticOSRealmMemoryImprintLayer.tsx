import type {
    MysticOSRealmMemoryImprint
}
from "./MysticOSRealmMemoryImprint";


interface Props {

    memory:
        MysticOSRealmMemoryImprint;

}



export function MysticOSRealmMemoryImprintLayer({

    memory

}:Props){


    return (

        <div

            data-realm-memory="true"

            data-realm-id={
                memory.realmId
            }

            data-visit-count={
                memory.visitCount
            }


            style={{

                position:"absolute",

                bottom:"24px",

                left:"24px",

                zIndex:40,

                pointerEvents:"none",

                color:"#ffffff",

                opacity:0.75,

                fontSize:"14px",

                letterSpacing:"1px"

            }}

        >

            {memory.memoryNote}

        </div>

    );

}