interface Props {

    areas:
    {
        id:string;
        name:string;
        symbol:string;
        status:string;
    }[];

}



export function TempleMap({

    areas

}:Props){


    return (

        <section

            style={{

                position:"relative",

                width:"100%",

                padding:"20px",

                boxSizing:"border-box",

                color:"#ffffff",

                textAlign:"center"

            }}

        >


            <h2

                style={{

                    margin:"16px 0",

                    color:"#ffe7a0",

                    fontSize:"22px",

                    fontWeight:800,

                    letterSpacing:"2px",

                    textShadow:

                        "0 0 12px rgba(255,220,120,.45)"

                }}

            >

                🏛 Không gian Thánh Điện

            </h2>



            <div

                style={{

                    display:"flex",

                    flexDirection:"column",

                    gap:"12px",

                    alignItems:"center"

                }}

            >

            {

                areas.map(

                    area => (

                        <div

                            key={area.id}

                            style={{

                                width:"80%",

                                padding:"12px 18px",

                                boxSizing:"border-box",

                                borderRadius:"16px",

                                background:

                                    "rgba(40,60,130,.32)",

                                border:

                                    "1px solid rgba(130,170,255,.35)",

                                color:"#dbe5ff",

                                fontSize:"16px",

                                letterSpacing:"1px",

                                boxShadow:

                                    "0 0 16px rgba(80,120,255,.15)"

                            }}

                        >

                            <span

                                style={{

                                    fontSize:"22px",

                                    marginRight:"10px"

                                }}

                            >

                                {area.symbol}

                            </span>


                            {area.name}


                        </div>

                    )

                )

            }


            </div>


        </section>

    );

}