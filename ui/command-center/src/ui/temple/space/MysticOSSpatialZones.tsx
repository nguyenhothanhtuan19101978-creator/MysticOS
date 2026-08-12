import type {
    MysticOSRealmIdentity
}
from "./MysticOSRealmIdentity";

import type {
    MysticOSRealmInteraction
}
from "./MysticOSRealmInteraction";



interface Props {

    realms:
        MysticOSRealmIdentity[];


    interaction:
        MysticOSRealmInteraction | null;


    onInteraction:
        (
            value:MysticOSRealmInteraction
        )=>void;

}



export function MysticOSSpatialZones({

    realms,

    interaction,

    onInteraction

}:Props){


return (

<div

    data-spatial-zones="true"

    style={{

        width:"100%",

        height:"100%",

        display:"grid",

        gridTemplateColumns:
            "repeat(3,1fr)",

        gap:"24px",

        padding:"32px"

    }}

>


{

realms.map(

realm=>(


<button


key={realm.id}



onClick={()=>{


onInteraction({

    realmId:
        realm.id,


    zoneId:
        realm.id,


    type:
        "FOCUS",


    active:true,


    timestamp:
        Date.now()

});


}}



data-active={

interaction?.realmId === realm.id

}



style={{


    minHeight:"180px",

    borderRadius:"32px",

    cursor:"pointer",

    background:

    `
    radial-gradient(
        circle,
        rgba(255,215,0,0.18),
        rgba(0,0,0,0.85)
    )
    `,


    color:"#fff"


}}

>


<h3>

{realm.name}

</h3>


<p>

{realm.description}

</p>


</button>


)

)


}


</div>

);

}