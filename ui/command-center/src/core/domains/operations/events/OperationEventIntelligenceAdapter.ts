import type {
    OperationEvent
} from "./OperationEventContract";


export class OperationEventIntelligenceAdapter {


    analyze(
        event:OperationEvent
    ){

        return {

            eventId:event.id,

            attention:
                event.severity === "HIGH",

            recommendation:
                this.resolve(event)

        };

    }


    private resolve(
        event:OperationEvent
    ){

        if(
            event.type === "TRIP_DELAYED"
        ){
            return "Kiá»ƒm tra nguyÃªn nhÃ¢n trá»… chuyáº¿n";
        }


        if(
            event.type === "VEHICLE_ISSUE"
        ){
            return "Kiá»ƒm tra tÃ¬nh tráº¡ng phÆ°Æ¡ng tiá»‡n";
        }


        return "Theo dÃµi váº­n hÃ nh";

    }

}
