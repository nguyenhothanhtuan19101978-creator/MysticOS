export interface IntentSignal {

    source:string;

    intent:string;

    timestamp:string;

}


export const FounderIntentSignal:

IntentSignal =

{

source:
"Founder",

intent:
"Civilization Evolution",

timestamp:
new Date().toISOString()

};
