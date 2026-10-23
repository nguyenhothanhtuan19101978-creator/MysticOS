import type {
    KernelRuntimeAdapter
} from "../runtime/KernelRuntimeAdapter";



export interface StartupReport {


    timestamp:number;


    kernelOnline:boolean;


    success:boolean;


}





export class StartupDiagnostics {



    private kernel:
        KernelRuntimeAdapter;




    constructor(
        kernel:KernelRuntimeAdapter
    ){

        this.kernel =
            kernel;

    }





    run():

    StartupReport {


        return {


            timestamp:
                Date.now(),


            kernelOnline:
                this.kernel.kernel.isOnline(),



            success:
                this.kernel.kernel.isOnline()


        };


    }


}