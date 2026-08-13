import {

    useState

} from "react";


import {

    initialNavigationState

} from "./NavigationState";


import {

    PortalController

} from "./PortalController";



interface Props {

    rooms:string[];

}



export function TempleNavigator({

    rooms

}:Props){


    const [navigation,setNavigation]

        = useState(

            initialNavigationState

        );



    const controller =

        new PortalController();



    return (

        <section

            style={{

                position:"relative",

                width:"100%",

                padding:"20px",

                boxSizing:"border-box",

                textAlign:"center",

                color:"#ffffff"

            }}

        >


            <h2

                style={{

                    margin:"16px 0",

                    color:"#ffe7a0",

                    fontSize:"22px",

                    letterSpacing:"2px",

                    textShadow:

                        "0 0 12px rgba(255,220,120,.45)"

                }}

            >

                🧭 Không gian hiện tại:

                {" "}

                {

                    navigation.currentRoom

                }


            </h2>



            <div

                style={{

                    display:"flex",

                    flexWrap:"wrap",

                    justifyContent:"center",

                    gap:"12px"

                }}

            >

            {

            rooms.map(

                room => (


                    <button


                        key={room}



                        onClick={()=>{


                            setNavigation(


                                controller.navigate(

                                    navigation,

                                    room

                                )

                            );


                        }}



                        style={{


                            padding:

                                "10px 18px",


                            borderRadius:

                                "999px",


                            border:

                                "1px solid rgba(140,180,255,.45)",


                            background:

                                "rgba(40,60,130,.35)",


                            color:

                                "#dbe5ff",


                            cursor:

                                "pointer",


                            fontSize:

                                "14px",


                            letterSpacing:

                                "1px",


                            boxShadow:

                                "0 0 16px rgba(80,120,255,.18)"


                        }}



                    >


                        🚪 {room}


                    </button>


                )

            )

            }


            </div>


        </section>

    );


}