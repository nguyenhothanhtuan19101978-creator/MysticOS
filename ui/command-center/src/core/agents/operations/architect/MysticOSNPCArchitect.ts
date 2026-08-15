import {
    MysticOSNPCArchitectRuntime
} from "./MysticOSNPCArchitectRuntime";

export class MysticOSNPCArchitect {

    private readonly runtime:
        MysticOSNPCArchitectRuntime;

    constructor(){

        this.runtime =
            new MysticOSNPCArchitectRuntime();

    }

    getIdentity(){

        return this.runtime.identity;

    }

    getCapabilities(){

        return [
            ...this.runtime.capabilities
        ];

    }

    createContext(){

        return this.runtime.createContext();

    }

    observe(reason:string){

        return this.runtime.decide(
            "OBSERVE",
            true,
            reason
        );

    }

    interpret(reason:string){

        return this.runtime.decide(
            "INTERPRET",
            true,
            reason
        );

    }

    reason(reason:string){

        return this.runtime.decide(
            "REASON",
            true,
            reason
        );

    }

    recommend(reason:string){

        return this.runtime.decide(
            "RECOMMEND",
            true,
            reason
        );

    }

    govern(reason:string){

        return this.runtime.decide(
            "GOVERN",
            true,
            reason
        );

    }

    execute(
        authorized:boolean,
        reason:string
    ){

        return this.runtime.decide(
            "EXECUTE",
            authorized,
            reason
        );

    }

    verify(reason:string){

        return this.runtime.decide(
            "VERIFY",
            true,
            reason
        );

    }

    learn(reason:string){

        return this.runtime.decide(
            "LEARN",
            true,
            reason
        );

    }

}
