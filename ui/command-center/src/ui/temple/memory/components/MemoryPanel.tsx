// src/ui/temple/memory/components/MemoryPanel.tsx


import {

    MemoryHealthBadge

} from "./MemoryHealthBadge";



import {

    MemoryTimeline

} from "./MemoryTimeline";





interface Props {


    memoryCount:number;


    lastMemory:string;


    learningStatus:string;


}





export function MemoryPanel({

    memoryCount,

    lastMemory,

    learningStatus

}:Props){



    return (



        <section>


            <h3>

                🧠 Memory Core

            </h3>




            <p>

                📚 Records:

                {" "}

                {memoryCount}

            </p>




            <MemoryTimeline


                lastMemory={

                    lastMemory

                }


            />





            <MemoryHealthBadge


                status={

                    learningStatus

                }


            />



        </section>


    );


}