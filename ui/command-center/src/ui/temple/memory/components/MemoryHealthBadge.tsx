// src/ui/temple/memory/components/MemoryHealthBadge.tsx


interface Props {


    status:string;


}



export function MemoryHealthBadge({

    status

}:Props){



    return (


        <span>


            🧠 Memory:

            {" "}

            {status}


        </span>


    );


}