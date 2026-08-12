import type {
    MysticOSRealmIdentity
} from "./MysticOSRealmIdentity";



interface Props {

    realms:

        MysticOSRealmIdentity[];

}



const positions:

Record<string, React.CSSProperties> = {


    "FOUNDER":
    {
        top:"10%",
        left:"50%"
    },


    "INTELLIGENCE":
    {
        top:"40%",
        left:"12%"
    },


    "GOVERNANCE":
    {
        top:"40%",
        right:"12%"
    },


    "CONSCIOUSNESS":
    {
        top:"50%",
        left:"50%"
    },


    "EVOLUTION":
    {
        bottom:"15%",
        left:"22%"
    },


    "STRATEGY":
    {
        bottom:"15%",
        right:"22%"
    },


    "RUNTIME":
    {
        bottom:"5%",
        left:"50%"
    }

};



export function MysticOSSpatialZones({

    realms

}:Props){


    return (

        <>

        {
            realms.map(

                realm => (

                    <section

                        key={
                            realm.id
                        }


                        data-realm-id={
                            realm.id
                        }


                        data-realm-type={
                            realm.type
                        }


                        style={{

                            position:
                                "absolute",


                            ...positions[
                                realm.type
                            ],


                            transform:
                                "translate(-50%, -50%)",


                            width:
                                "170px",


                            minHeight:
                                "90px",


                            display:
                                "flex",


                            flexDirection:
                                "column",


                            justifyContent:
                                "center",


                            alignItems:
                                "center",


                            borderRadius:
                                "32px",


                            background:
                            `
                            radial-gradient(
                                circle,
                                rgba(255,215,0,0.2),
                                rgba(0,0,0,0.5)
                            )
                            `,


                            border:
                            "1px solid rgba(255,215,0,0.3)",


                            color:
                                "#fff",


                            zIndex:
                                3


                        }}

                    >

                        <strong>

                            {
                                realm.symbol
                            }

                            {" "}

                            {
                                realm.name
                            }

                        </strong>


                        <small>

                            {
                                realm.description
                            }

                        </small>


                    </section>

                )

            )
        }

        </>

    );

}