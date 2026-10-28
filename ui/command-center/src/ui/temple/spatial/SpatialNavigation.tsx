interface Props {


    rooms:string[];


}



export function SpatialNavigation({

    rooms

}:Props){



    return (



        <nav>


            {

            rooms.map(

                room => (


                    <button key={room}>


                        🏛 {room}


                    </button>


                )

            )

            }



        </nav>


    );


}