interface Props {

    title:string;

    state:string;

    children:React.ReactNode;

}



export function TempleShell({

    title,

    state,

    children

}:Props){



    return (

        <section>


            <header>

                <h1>

                    🏛 {title}

                </h1>


                <span>

                    {state}

                </span>


            </header>




            <div>

                {children}

            </div>



        </section>

    );


}