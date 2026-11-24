/** Evento de dominio publicado en proceso para desacoplar reacciones entre slices. */
export interface DomainEvent<TType extends string = string, TPayload = unknown> {
  readonly type: TType;
  readonly payload: TPayload;
  readonly occurredAt: Date;
}

export type EventHandler<E extends DomainEvent = DomainEvent> = (event: E) => Promise<void> | void;

/** Puerto de publicación y suscripción de eventos entre slices. */
export interface EventBus {
  publish<E extends DomainEvent>(event: E): Promise<void>;
  subscribe<E extends DomainEvent>(
    eventType: E["type"],
    handler: EventHandler<E>,
    subscriberKey?: string,
  ): () => void;
}
