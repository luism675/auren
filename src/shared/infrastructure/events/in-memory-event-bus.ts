import type { DomainEvent, EventBus, EventHandler } from "@/shared/application/event-bus";

/** Bus de eventos en proceso con deduplicación opcional por clave de suscriptor. */
export class InMemoryEventBus implements EventBus {
  private readonly handlers = new Map<string, Map<string, EventHandler>>();
  private anonSeq = 0;

  async publish<E extends DomainEvent>(event: E): Promise<void> {
    const porTipo = this.handlers.get(event.type);
    if (!porTipo || porTipo.size === 0) return;

    for (const handler of [...porTipo.values()]) {
      await handler(event);
    }
  }

  subscribe<E extends DomainEvent>(
    eventType: E["type"],
    handler: EventHandler<E>,
    subscriberKey?: string,
  ): () => void {
    let porTipo = this.handlers.get(eventType);
    if (!porTipo) {
      porTipo = new Map();
      this.handlers.set(eventType, porTipo);
    }

    const key = subscriberKey ?? `__anon_${++this.anonSeq}`;
    porTipo.set(key, handler as EventHandler);

    return () => {
      porTipo?.delete(key);
    };
  }
}

const globalBus = globalThis as unknown as {
  __aurenEventBus?: InMemoryEventBus;
};

/** Instancia compartida en proceso para que los slices reaccionen a eventos sin duplicarse en HMR. */
export function getEventBus(): EventBus {
  if (!globalBus.__aurenEventBus) {
    globalBus.__aurenEventBus = new InMemoryEventBus();
  }
  return globalBus.__aurenEventBus;
}
