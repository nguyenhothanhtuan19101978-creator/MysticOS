// src/ui/temple/CharacterPanel.tsx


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



        <section>



            <h2>

                🌟 Danh tính Awakening

            </h2>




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




        </section>



    );



}