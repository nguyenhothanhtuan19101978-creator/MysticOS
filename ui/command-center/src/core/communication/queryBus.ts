import type { Query } from "./queryTypes";

type QueryHandler = (payload?: unknown) => unknown;

class QueryBus {
  private handlers = new Map<string, QueryHandler>();

  register(name: string, handler: QueryHandler) {
    this.handlers.set(name, handler);
  }

  ask(query: Query) {
    const handler = this.handlers.get(query.name);

    if (!handler) {
      console.warn(`Unknown query: ${query.name}`);
      return null;
    }

    return handler(query.payload);
  }

  listQueries() {
    return [...this.handlers.keys()];
  }
}

export const queryBus = new QueryBus();