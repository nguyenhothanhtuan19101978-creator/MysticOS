// src/ui/temple/memory/components/MemoryTimeline.tsx


interface Props {


    lastMemory:string;


}



export function MemoryTimeline({

    lastMemory

}:Props){



    return (



        <div>


            <h4>

                📚 Last Memory

            </h4>


            <p>

                {lastMemory}

            </p>


        </div>


    );


}