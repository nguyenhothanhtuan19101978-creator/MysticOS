import { ContextAccessPolicy } from "./ContextAccessPolicy";
import { ContextFlowValidator } from "./ContextFlowValidator";
import { ContextBridgeAudit } from "./ContextBridgeAudit";


export class ContextBridge {


    private policy =
        new ContextAccessPolicy();


    private validator =
        new ContextFlowValidator();


    private audit =
        new ContextBridgeAudit();



    transmit(source: string, context: unknown) {


        const access =
            this.policy.check(source);


        if (!access.allowed) {

            return {
                delivered: false,
                reason: access.reason
            };

        }


        const result =
            this.validator.validate(context);


        this.audit.record({
            source,
            result
        });


        return {

            delivered: result.valid,

            context: result.payload

        };

    }

}
