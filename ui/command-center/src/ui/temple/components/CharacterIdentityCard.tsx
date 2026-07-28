// src/ui/temple/components/CharacterIdentityCard.tsx


interface Props {


    symbol:string;


    name:string;


    role:string;


    status:string;


}



export function CharacterIdentityCard({

    symbol,

    name,

    role,

    status

}:Props){



    return (



        <article>



            <div>

                <h2>

                    {symbol}

                </h2>


            </div>



            <div>


                <h3>

                    {name}

                </h3>



                <p>

                    {role}

                </p>



                <span>

                    Status:
                    {" "}
                    {status}

                </span>



            </div>



        </article>



    );



}