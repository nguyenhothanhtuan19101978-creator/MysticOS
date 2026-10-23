import {
  CompanionState
} from "./CompanionState";


import type {
  CompanionState as CompanionStateType
} from "./CompanionState";


import {
  PersonalityEngine
} from "./PersonalityEngine";


import {
  IntentAnalyzer
} from "./IntentAnalyzer";


import {
  MemoryBridge
} from "./MemoryBridge";


import {
  ResponseGenerator
} from "./ResponseGenerator";


import {
  ConversationEngine
} from "./ConversationEngine";



export class CompanionRuntime {


  private state: CompanionStateType =
    CompanionState.OFFLINE;


  private personality:
    PersonalityEngine;


  private memory:
    MemoryBridge;


  private conversation:
    ConversationEngine;



  constructor(){


    this.personality =
      new PersonalityEngine();



    this.memory =
      new MemoryBridge();



    const analyzer =
      new IntentAnalyzer();



    const generator =
      new ResponseGenerator(
        this.personality
      );



    this.conversation =
      new ConversationEngine(
        analyzer,
        generator
      );

  }



  initialize(): void {


    this.state =
      CompanionState.INITIALIZING;



    this.state =
      CompanionState.READY;


  }



  chat(
    message:string
  ){


    this.state =
      CompanionState.THINKING;



    this.memory.remember(
      message
    );



    const result =
      this.conversation.process(
        message
      );



    this.state =
      CompanionState.RESPONDING;



    return result;

  }



  getState():
    CompanionStateType {


    return this.state;

  }


}