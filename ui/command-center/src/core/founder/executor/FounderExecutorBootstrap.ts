import {
    FounderExecutorRegistry
}
from "./FounderExecutorRegistry";


import {
    ThanhLongDuongExecutor
}
from "./ThanhLongDuongExecutor";


import {
    ThanhPhungDuongExecutor
}
from "./ThanhPhungDuongExecutor";



export class FounderExecutorBootstrap {


    static initialize(): void {


        FounderExecutorRegistry.register(
            new ThanhLongDuongExecutor()
        );


        FounderExecutorRegistry.register(
            new ThanhPhungDuongExecutor()
        );

    }

}
