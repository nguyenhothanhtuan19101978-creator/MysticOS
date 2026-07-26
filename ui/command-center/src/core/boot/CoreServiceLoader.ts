import {
  ServiceRegistry
} from "../runtime";


export class CoreServiceLoader {


  private registry: ServiceRegistry;


  constructor(
    registry: ServiceRegistry
  ){

    this.registry = registry;

  }



  async load(): Promise<void>{


    console.log(
      "🔧 Loading Core Services..."
    );


    /*
      Core services sẽ được đăng ký tại đây:

      MemoryService
      AgentService
      IntelligenceService
      CompanionService

      Ví dụ:

      this.registry.register(
        memoryService
      );

    */


    console.log(
      "📦 Registered Services:",
      this.registry.list()
    );


    console.log(
      "✅ Core Services Loaded"
    );


  }

}