interface Props {


    symbol:string;


    name:string;


    description:string;


    status:string;


}



export function TempleRoom({

    symbol,

    name,

    description,

    status

}:Props){



    return (



        <article className="temple-room">



            <h2>

                {symbol}

            </h2>



            <h3>

                {name}

            </h3>



            <p>

                {description}

            </p>



            <span>

                {status}

            </span>



        </article>



    );

}