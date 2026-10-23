export interface IntentResult {

  intent: string;

  confidence: number;

}



export class IntentAnalyzer {


  analyze(
    message: string
  ): IntentResult {


    return {

      intent:
        message.length > 0
          ? "conversation"
          : "unknown",

      confidence:
        message.length > 0
          ? 0.8
          : 0

    };

  }

}