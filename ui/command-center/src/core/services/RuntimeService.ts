import type { IService } from "../kernel/types";
import { SpatialRuntime } from "../runtime";


export class RuntimeService implements IService {


  id = "runtime";


  private spatialRuntime:
    SpatialRuntime;



  constructor(){

    this.spatialRuntime =
      new SpatialRuntime();

  }



  async initialize(): Promise<void>{

    await this.spatialRuntime.initialize();

  }



  async start(): Promise<void>{

  }



  async stop(): Promise<void>{

  }



  async dispose(): Promise<void>{

  }



  getRuntime(){

    return this.spatialRuntime;

  }


}