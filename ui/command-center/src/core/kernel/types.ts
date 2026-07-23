export interface IService {

  /**
   * Unique service identifier
   */
  id: string;


  /**
   * Prepare resources
   */
  initialize(): Promise<void>;


  /**
   * Start service
   */
  start(): Promise<void>;


  /**
   * Stop service
   */
  stop(): Promise<void>;


  /**
   * Release resources
   */
  dispose(): Promise<void>;

}



export interface IServiceRegistry {

  register(
    service: IService
  ): void;


  unregister(
    id: string
  ): void;


  get<T extends IService>(
    id: string
  ): T;


  has(
    id: string
  ): boolean;


  list(): IService[];

}



export interface IKernel {

  register(
    service: IService
  ): void;


  get<T extends IService>(
    id: string
  ): T;


  initialize(): Promise<void>;


  start(): Promise<void>;


  shutdown(): Promise<void>;

}