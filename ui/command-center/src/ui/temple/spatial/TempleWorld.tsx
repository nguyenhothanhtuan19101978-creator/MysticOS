import {

    TempleRoom

} from "./TempleRoom";



interface Props {


    areas:


    {

        id:string;

        name:string;

        symbol:string;

        status:string;

    }[];


}





export function TempleWorld({

    areas

}:Props){



    return (



        <section>


            <h2>

                🌌 Không Gian Thánh Điện

            </h2>




            {


            areas.map(

                area => (


                    <TempleRoom


                        key={
                            area.id
                        }


                        symbol={
                            area.symbol
                        }


                        name={
                            area.name
                        }


                        description={

                            "Khu vực trong Thánh Điện Thần Bí"

                        }


                        status={
                            area.status
                        }


                    />


                )

            )


            }



        </section>


    );


}