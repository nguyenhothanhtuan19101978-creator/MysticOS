export interface IService {
  readonly id: string;

  initialize(): Promise<void>;

  start(): Promise<void>;

  stop(): Promise<void>;

  dispose(): Promise<void>;
}


export interface IEventBus {
  on(
    event: string,
    listener: (payload?: unknown) => void
  ): void;

  off(
    event: string,
    listener: (payload?: unknown) => void
  ): void;

  emit(
    event: string,
    payload?: unknown
  ): void;
}


export interface IServiceRegistry {
  register(service: IService): void;

  unregister(id: string): void;

  get<T extends IService>(id: string): T;

  has(id: string): boolean;

  list(): IService[];
}


export interface IKernel {
  initialize(): Promise<void>;

  start(): Promise<void>;

  shutdown(): Promise<void>;

  register(service: IService): void;

  get<T extends IService>(id: string): T;
}