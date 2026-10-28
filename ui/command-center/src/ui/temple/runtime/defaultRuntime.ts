import {

    TempleRuntimeSync

} from "./TempleRuntimeSync";



import {

    RuntimeStatusAdapter

} from "./RuntimeStatusAdapter";





export const templeRuntime =

new TempleRuntimeSync();





const adapter =

new RuntimeStatusAdapter();





templeRuntime.sync(


    adapter.create(

        "thanh-long-duong",

        "ACTIVE",

        "Decision execution running"

    )


);





templeRuntime.sync(


    adapter.create(

        "thanh-phung-duong",

        "ACTIVE",

        "Learning cycle running"

    )


);