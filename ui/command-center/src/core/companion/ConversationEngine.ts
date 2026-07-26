import {
  IntentAnalyzer
} from "./IntentAnalyzer";


import {
  ResponseGenerator
} from "./ResponseGenerator";



export class ConversationEngine {


  private analyzer:
    IntentAnalyzer;


  private generator:
    ResponseGenerator;



  constructor(
    analyzer: IntentAnalyzer,
    generator: ResponseGenerator
  ){

    this.analyzer =
      analyzer;


    this.generator =
      generator;

  }



  process(
    message:string
  ){


    const intent =
      this.analyzer.analyze(
        message
      );



    const response =
      this.generator.generate(
        message
      );



    return {

      intent,

      response

    };

  }

}