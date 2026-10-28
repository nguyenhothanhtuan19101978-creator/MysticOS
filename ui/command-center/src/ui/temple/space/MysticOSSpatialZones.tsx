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



    onPortalEnter:

        (
            realmId:string
        )=>void;

}



export function MysticOSSpatialZones({

    realms,

    interaction,

    onInteraction,

    onPortalEnter


}:Props){



    return (


        <div


            data-spatial-zones="true"



            style={{


                width:
                    "100%",



                height:
                    "100%",



                display:
                    "grid",



                gridTemplateColumns:

                    "repeat(3,1fr)",



                gap:

                    "24px",



                padding:

                    "32px",



                overflow:

                    "auto"


            }}



        >



        {


        realms.map(

            realm => (


                <button


                    key={realm.id}



                    data-realm-id={

                        realm.id

                    }



                    data-active={

                        interaction?.realmId === realm.id

                    }



                    onClick={()=>{


                        onInteraction({


                            realmId:

                                realm.id,



                            zoneId:

                                realm.id,



                            type:

                                "FOCUS",



                            active:

                                true,



                            timestamp:

                                Date.now()


                        });



                        onPortalEnter(

                            realm.id

                        );


                    }}



                    style={{



                        minHeight:

                            "180px",



                        borderRadius:

                            "32px",



                        cursor:

                            "pointer",



                        border:

                            "1px solid rgba(255,255,255,0.15)",



                        background:

                        `
                        radial-gradient(
                            circle,
                            rgba(255,215,0,0.18),
                            rgba(0,0,0,0.85)
                        )
                        `,



                        color:

                            "#FFFFFF"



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