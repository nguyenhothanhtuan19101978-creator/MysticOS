import type {
    RuntimeResultContract
}
from "../contracts/RuntimeResultContract";


import {
    EvidenceCollector
}
from "./EvidenceCollector";


export class EvidenceBridge {


    private collector =
    new EvidenceCollector();


    receive(
        result:RuntimeResultContract
    )
    {

        return this.collector.collect(result);

    }


}
