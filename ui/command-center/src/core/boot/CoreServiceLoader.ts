import {
    ServiceRegistry,
    memoryRuntimeService
} from "../runtime";



export class CoreServiceLoader {


    private registry:
        ServiceRegistry;



    constructor(
        registry: ServiceRegistry
    ){

        this.registry =
            registry;

    }



    async load():
    Promise<void>{


        console.log(
            "🔧 Loading Core Services..."
        );



        this.registry.register(
            memoryRuntimeService
        );



        console.log(
            "📦 Registered Services:",
            this.registry.list()
        );



        await this.registry.startAll();



        console.log(
            "✅ Core Services Loaded"
        );


    }

}