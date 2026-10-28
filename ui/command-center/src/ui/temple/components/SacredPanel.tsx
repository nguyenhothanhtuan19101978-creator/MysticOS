// src/ui/temple/components/SacredPanel.tsx


interface Props {


    title:string;


    children:React.ReactNode;


}



export function SacredPanel({

    title,

    children

}:Props){


    return (


        <section className="sacred-panel">


            <h2>

                {title}

            </h2>


            <div>

                {children}

            </div>


        </section>


    );


}