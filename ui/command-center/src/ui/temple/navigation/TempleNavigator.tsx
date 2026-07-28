// src/ui/temple/navigation/TempleNavigator.tsx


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



        <section>



            <h2>

                🧭 Không gian hiện tại:

                {" "}

                {

                navigation.currentRoom

                }

            </h2>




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


                    >



                        🚪 {room}



                    </button>


                )

            )


            }



        </section>



    );


}