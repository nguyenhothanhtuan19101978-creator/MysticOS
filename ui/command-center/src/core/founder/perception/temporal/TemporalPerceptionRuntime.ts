import {
    MysticEyeUnifiedPerceptionHub
}
from "../MysticEyeUnifiedPerceptionHub";


import {
    TemporalPerceptionAdapter
}
from "./TemporalPerceptionAdapter";


import {
    TemporalPatternService
}
from "./TemporalPatternService";


import {
    TemporalEvidenceCapturePipeline
}
from "./TemporalEvidenceCapturePipeline";





export class TemporalPerceptionRuntime {


    private adapter:
        TemporalPerceptionAdapter;


    private patternService:
        TemporalPatternService;


    private evidencePipeline:
        TemporalEvidenceCapturePipeline;





    constructor(
        hub:MysticEyeUnifiedPerceptionHub
    ){


        this.adapter =
            new TemporalPerceptionAdapter(
                hub
            );



        this.patternService =
            new TemporalPatternService(

                this.adapter.getBuffer()

            );



        this.evidencePipeline =
            new TemporalEvidenceCapturePipeline();


    }







    start():void {


        console.log(

            "🕰 Mystic Eye Temporal Perception Runtime ONLINE"

        );


    }








    analyze(){


        const evidence =
            this.patternService.analyze();



        this.evidencePipeline.capture(
            evidence
        );



        return evidence;


    }



}
