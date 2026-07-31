// src/core/runtime/RuntimeDependencyGraph.ts


import type {
    RuntimeInstance
} from "./RuntimeTypes";



export class RuntimeDependencyGraph {


    private readonly runtimes =
        new Map<string, RuntimeInstance>();



    register(
        runtime: RuntimeInstance
    ): void {


        this.runtimes.set(
            runtime.descriptor.id,
            runtime
        );

    }





    validate(): void {


        for (
            const runtime
            of this.runtimes.values()
        ) {


            for (
                const dependency
                of runtime.descriptor.dependencies
            ) {


                if (
                    !this.runtimes.has(
                        dependency
                    )
                ) {


                    throw new Error(

                        `Missing runtime dependency '${dependency}' required by '${runtime.descriptor.id}'.`

                    );

                }

            }

        }

    }






    detectCycles(): void {


        const visiting =
            new Set<string>();


        const visited =
            new Set<string>();




        const visit =
            (
                id:string
            ):void => {


                if (
                    visiting.has(id)
                ) {

                    throw new Error(

                        `Runtime dependency cycle detected at '${id}'.`

                    );

                }



                if (
                    visited.has(id)
                ) {

                    return;

                }



                visiting.add(id);



                const runtime =
                    this.runtimes.get(id);



                for (
                    const dependency
                    of runtime?.descriptor.dependencies ?? []
                ) {


                    visit(
                        dependency
                    );

                }



                visiting.delete(id);


                visited.add(id);

            };




        for (
            const id
            of this.runtimes.keys()
        ) {

            visit(id);

        }

    }







    resolveOrder(): RuntimeInstance[] {


        this.validate();


        this.detectCycles();



        const result:
            RuntimeInstance[] = [];



        const visited =
            new Set<string>();




        const visit =
            (
                id:string
            ):void => {


                if (
                    visited.has(id)
                ) {

                    return;

                }



                const runtime =
                    this.runtimes.get(id);



                if (!runtime) {

                    return;

                }



                for (
                    const dependency
                    of runtime.descriptor.dependencies
                ) {


                    visit(
                        dependency
                    );

                }



                visited.add(id);



                result.push(
                    runtime
                );

            };




        for (
            const id
            of this.runtimes.keys()
        ) {


            visit(id);

        }



        return result;

    }

}
