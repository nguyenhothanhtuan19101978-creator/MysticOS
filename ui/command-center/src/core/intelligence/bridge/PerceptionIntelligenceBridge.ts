import type { ScreenModel } from "../../perception/ScreenModel";
import type { IntelligenceMessage } from "../bus/IntelligenceMessage";
import { IntelligenceBus } from "../IntelligenceBus";


export class PerceptionIntelligenceBridge {


    publish(
        model: ScreenModel
    ): IntelligenceMessage {


        const message: IntelligenceMessage = {

            id:
                `perception-${Date.now()}`,

            category:
                "system",

            action:
                "perception.screen.updated",

            data:
                model,

            createdAt:
                Date.now()

        };


        IntelligenceBus.publish(
            message
        );


        return message;

    }


}


export const perceptionIntelligenceBridge =
    new PerceptionIntelligenceBridge();
