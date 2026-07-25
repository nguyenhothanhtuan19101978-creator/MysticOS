// src/core/intelligence/LearningRuntimeTest.ts


import {
    LearningRuntime
} from "./LearningRuntime";



import type {
    MemoryRecord
} from "../memory/MemoryRecord";





export async function runLearningRuntimeTest(){



    console.log(
        "🧠 Learning Runtime Test Starting..."
    );





    const runtime =
        new LearningRuntime();





    await runtime.initialize();



    await runtime.start();







    const memories:

    MemoryRecord[] = [


        {


            id:
                crypto.randomUUID(),


            key:
                "mysticos.build.success",


            type:
                "PROJECT",


            content:
                "MysticOS build passed successfully",


            value:
                "BUILD PASS",


            source:
                "test",


            entityId:
                "mysticos",


            timestamp:
                Date.now(),


            createdAt:
                Date.now(),


            updatedAt:
                Date.now(),


            importance:
                100


        }


    ];







    const learning =

        runtime.process(
            memories
        );





    console.log(
        "📚 Learning Created:",
        learning
    );





    await runtime.stop();




    console.log(
        "✅ Learning Runtime Test Complete"
    );




    return learning;

}