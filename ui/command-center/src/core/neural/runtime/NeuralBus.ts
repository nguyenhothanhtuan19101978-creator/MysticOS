export class NeuralBus {

    private listeners = new Map<
        string,
        Set<(payload:unknown)=>void>
    >();

    publish(type:string,payload:unknown){

        const group=this.listeners.get(type);

        if(!group) return;

        group.forEach(listener=>listener(payload));

    }

    subscribe(

        type:string,

        listener:(payload:unknown)=>void

    ){

        if(!this.listeners.has(type)){

            this.listeners.set(type,new Set());

        }

        this.listeners.get(type)!.add(listener);

    }

}