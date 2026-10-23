import type { Query } from "./queryTypes";

type QueryHandler<T = unknown> =
  (payload?: unknown) => T;

type AsyncQueryHandler<T = unknown> =
  (payload?: unknown) => T | Promise<T>;

class QueryBus {
  private handlers =
    new Map<string, QueryHandler>();

  private asyncHandlers =
    new Map<string, AsyncQueryHandler>();

  register<T = unknown>(
    name: string,
    handler: QueryHandler<T>,
  ): void {
    this.handlers.set(
      name,
      handler as QueryHandler,
    );
  }

  registerAsync<T = unknown>(
    name: string,
    handler: AsyncQueryHandler<T>,
  ): void {
    this.asyncHandlers.set(
      name,
      handler as AsyncQueryHandler,
    );
  }

  execute<T = unknown>(
    query: Query,
  ): T | null {
    const handler =
      this.handlers.get(
        query.name,
      );

    if (!handler) {
      console.warn(
        `Unknown query: ${query.name}`,
      );

      return null;
    }

    return handler(
      query.payload,
    ) as T;
  }

  async executeAsync<T = unknown>(
    query: Query,
  ): Promise<T | null> {
    const asyncHandler =
      this.asyncHandlers.get(
        query.name,
      );

    if (asyncHandler) {
      return await asyncHandler(
        query.payload,
      ) as T;
    }

    const handler =
      this.handlers.get(
        query.name,
      );

    if (!handler) {
      console.warn(
        `Unknown query: ${query.name}`,
      );

      return null;
    }

    return await handler(
      query.payload,
    ) as T;
  }

  ask<T = unknown>(
    query: Query,
  ): T | null {
    return this.execute<T>(query);
  }

  listQueries(): string[] {
    return [
      ...this.handlers.keys(),
      ...this.asyncHandlers.keys(),
    ];
  }
}

export const queryBus =
  new QueryBus();

console.log(
  "QUERY BUS INSTANCE CREATED",
  queryBus,
);
