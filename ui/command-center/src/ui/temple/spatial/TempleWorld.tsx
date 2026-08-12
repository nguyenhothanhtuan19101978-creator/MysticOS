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

        <section

            style={{

                padding:"12px 20px"

            }}

        >

            <h2

                style={{

                    color:"#f5f7ff",

                    fontSize:"24px",

                    fontWeight:700,

                    textAlign:"center",

                    letterSpacing:"2px",

                    margin:
                    "20px 0",

                    textShadow:
                    "0 0 12px rgba(120,160,255,0.45)"

                }}

            >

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