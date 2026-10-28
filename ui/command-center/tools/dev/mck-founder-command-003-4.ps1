$ErrorActionPreference = "Stop"

$base = "src/core/founder/executor"


@"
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
"@ | Set-Content "$base/FounderExecutorBootstrap.ts"



Write-Host "MCK-FOUNDER-COMMAND-003.4 materialized"