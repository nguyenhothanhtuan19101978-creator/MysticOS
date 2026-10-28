$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-020.1 ==="
Write-Host "Living Environment Memory Persistence Layer"
Write-Host ""


$path="src/core/spatial/reality/living/memory"
$test="tests/spatial/reality"


foreach($folder in @(
    $path,
    $test
)){

    if(!(Test-Path $folder)){

        New-Item `
        -ItemType Directory `
        -Force `
        $folder | Out-Null

    }

}



@'
export interface RealityEnvironmentMemoryRecord {


    id:string;


    realityId:string;


    awarenessLevel:number;


    activeEntities:number;


    timestamp:number;


}
'@ | Out-File `
"$path/RealityEnvironmentMemoryRecord.ts" `
-Encoding utf8





@'
import type {
RealityEnvironmentMemoryRecord
}
from "./RealityEnvironmentMemoryRecord";



export class RealityEnvironmentMemoryRepository {


    private records:
    RealityEnvironmentMemoryRecord[] = [];



    save(
        record:
        RealityEnvironmentMemoryRecord
    ){

        this.records.push(record);

    }



    getAll(){

        return this.records;

    }


}
'@ | Out-File `
"$path/RealityEnvironmentMemoryRepository.ts" `
-Encoding utf8





@'
import {
RealityEnvironmentMemoryRepository
}
from "./RealityEnvironmentMemoryRepository";


import type {
RealityEnvironmentMemoryRecord
}
from "./RealityEnvironmentMemoryRecord";



export class RealityEnvironmentMemoryPersistence {



    private repository =
        new RealityEnvironmentMemoryRepository();



    persist(
        record:
        RealityEnvironmentMemoryRecord
    ){

        this.repository.save(record);


        return record;

    }



    history(){

        return this.repository.getAll();

    }


}
'@ | Out-File `
"$path/RealityEnvironmentMemoryPersistence.ts" `
-Encoding utf8





@'
export interface RealityEnvironmentTemporalContext {


    realityId:string;


    snapshotCount:number;


    latestTimestamp:number;


}
'@ | Out-File `
"$path/RealityEnvironmentTemporalContext.ts" `
-Encoding utf8





@'
import {
RealityEnvironmentMemoryPersistence
}
from "../../src/core/spatial/reality/living/memory/RealityEnvironmentMemoryPersistence";



const memory =
new RealityEnvironmentMemoryPersistence();



memory.persist({

    id:"snapshot-001",

    realityId:"mysticos-world",

    awarenessLevel:1,

    activeEntities:0,

    timestamp:Date.now()

});



if(
memory.history().length !== 1
){

    throw new Error(
        "Memory persistence failed"
    );

}



console.log(
"MCK-SPATIAL-RENDER-020.1 PASS"
);

'@ | Out-File `
"tests/spatial/reality/RealityEnvironmentMemoryPersistence.test.ts" `
-Encoding utf8





Write-Host ""
Write-Host "[1/3] Memory Record Created"
Write-Host "[2/3] Persistence Repository Created"
Write-Host "[3/3] Build Validation"



npm run build



if($LASTEXITCODE -ne 0){

    Write-Host "BUILD FAILED"

    exit 1

}



Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-020.1 COMPLETE ==="