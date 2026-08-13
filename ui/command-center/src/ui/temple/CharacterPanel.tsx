import {

    CharacterIdentityCard

} from "./components/CharacterIdentityCard";



interface Props {


    characters:


    {

        id:string;

        name:string;

        symbol:string;

        role:string;

        status:string;


    }[];


}





export function CharacterPanel({

    characters

}:Props){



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


                    fontWeight:800,


                    letterSpacing:"2px",


                    textShadow:


                        "0 0 14px rgba(255,220,120,.5)"


                }}



            >


                🌟 Danh tính Awakening


            </h2>





            <div


                style={{


                    display:"flex",


                    flexWrap:"wrap",


                    justifyContent:"center",


                    gap:"16px"


                }}


            >



            {


            characters.map(


                character => (


                    <CharacterIdentityCard



                        key={

                            character.id

                        }



                        symbol={

                            character.symbol

                        }



                        name={

                            character.name

                        }



                        role={

                            character.role

                        }



                        status={

                            character.status

                        }



                    />


                )


            )


            }



            </div>




        </section>



    );

}