interface Props {


    target:string;


}



export function TemplePortal({

    target

}:Props){



    return (

        <button>


            🚪 Đi tới:

            {" "}

            {target}


        </button>

    );


}