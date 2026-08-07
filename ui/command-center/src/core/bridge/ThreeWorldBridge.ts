import type {
    FounderIntentContract
}
from "./contracts/FounderIntentContract";


import type {
    BridgeResult
}
from "./contracts/BridgeResult";


export class ThreeWorldBridge {


    processIntent(
        intent:FounderIntentContract
    )
    :
    BridgeResult<FounderIntentContract>
    {

        return {

            success:true,

            data:intent,

            timestamp:Date.now()

        };

    }


}
