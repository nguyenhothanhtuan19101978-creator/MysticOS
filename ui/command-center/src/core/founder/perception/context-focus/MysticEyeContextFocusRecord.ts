export type MysticEyeContext =

    | "FOUNDER_SANCTUM"
    | "COMMAND_CENTER"
    | "AI_COUNCIL_SPACE"
    | "KNOWLEDGE_GALAXY"
    | "SIMULATION_LAB"
    | "UNKNOWN";




export interface MysticEyeContextFocusRecord {


    source:
        "MYSTIC_EYE";



    type:
        "CONTEXT_FOCUS_RECORD";



    context:
        MysticEyeContext;



    attention:

        | "LOW"
        | "NORMAL"
        | "HIGH"
        | "CRITICAL";



    reason:
        string;



    authority:
        "PERCEPTION_ONLY";


}
