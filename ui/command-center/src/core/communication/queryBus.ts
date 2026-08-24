import type { Query } from "./queryTypes";

type QueryHandler<T = unknown> =
  (payload?: unknown) => T;

class QueryBus {
  private handlers =
    new Map<string, QueryHandler>();

  register<T = unknown>(
    name: string,
    handler: QueryHandler<T>,
  ): void {
    this.handlers.set(
      name,
      handler as QueryHandler,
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

  ask<T = unknown>(
    query: Query,
  ): T | null {
    return this.execute<T>(query);
  }

  listQueries(): string[] {
    return [
      ...this.handlers.keys(),
    ];
  }
}

export const queryBus =
  new QueryBus();