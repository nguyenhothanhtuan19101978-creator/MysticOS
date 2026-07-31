export interface Service {

    name: string;

    start?(): Promise<void>;

    stop?(): Promise<void>;

}



export type ServiceStatus =

    | "REGISTERED"

    | "RUNNING"

    | "STOPPED"

    | "ERROR";



interface ServiceRuntimeInfo {

    service: Service;

    status: ServiceStatus;

    error?: unknown;

    startedAt?: Date;

    stoppedAt?: Date;

}





export class ServiceRegistry {



    private services =
        new Map<string, ServiceRuntimeInfo>();





    register(
        service: Service
    ): void {


        this.services.set(
            service.name,
            {
                service,
                status: "REGISTERED"
            }
        );


    }





    unregister(
        name: string
    ): boolean {


        return this.services.delete(name);

    }





    get<T extends Service>(
        name: string
    ): T | undefined {


        return this.services
            .get(name)
            ?.service as T | undefined;


    }





    async startAll(): Promise<void> {


        for(
            const entry
            of this.services.values()
        ){

            try {


                await entry.service.start?.();


                entry.status =
                    "RUNNING";


                entry.startedAt =
                    new Date();


            }

            catch(error){


                entry.status =
                    "ERROR";


                entry.error =
                    error;


            }

        }


    }





    async stopAll(): Promise<void> {


        for(
            const entry
            of this.services.values()
        ){

            try {


                await entry.service.stop?.();


                entry.status =
                    "STOPPED";


                entry.stoppedAt =
                    new Date();


            }

            catch(error){


                entry.status =
                    "ERROR";


                entry.error =
                    error;


            }

        }


    }





    list(): string[] {


        return [
            ...this.services.keys()
        ];


    }





    status(){


        return [
            ...this.services.entries()
        ]
        .map(
            ([
                name,
                info
            ]) => ({

                name,

                status:
                    info.status,

                error:
                    info.error ?? null

            })
        );


    }



}

