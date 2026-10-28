// src/ui/temple/components/StatusBadge.tsx


interface Props {


    status:string;


}



export function StatusBadge({

    status

}:Props){



    return (


        <span className="status-badge">


            {status}


        </span>


    );


}