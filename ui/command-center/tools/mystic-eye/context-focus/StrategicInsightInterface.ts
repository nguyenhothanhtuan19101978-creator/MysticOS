import { StrategicPriorityMapper }
from "./StrategicPriorityMapper";

import { DecisionSupportSignalFactory }
from "./DecisionSupportSignal";

import { InsightContextBridge }
from "./InsightContextBridge";


export class StrategicInsightInterface {


    private mapper =
        new StrategicPriorityMapper();


    private signalFactory =
        new DecisionSupportSignalFactory();


    private bridge =
        new InsightContextBridge();



    interpret(
        insight: unknown
    ) {


        const context =
            this.bridge.connect(
                insight
            );


        const priority =
            this.mapper.map(
                context
            );


        return this.signalFactory.create(

            "strategic-insight-signal",

            priority.level

        );

    }


}
