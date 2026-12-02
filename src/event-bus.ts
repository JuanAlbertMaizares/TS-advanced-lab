

type EventMap = Record<string, unknown>;

type Handler<T> = (payload: T) => void | Promise<void>;

// Extrae el payload de un evento concreto
type PayloadOf<M extends EventMap, E extends keyof M> = M[E];

export class TypedEventBus<M extends EventMap> {
  // Guardamos handlers con un tipo interno laxo (por la invarianza)
  private handlers: { [K in keyof M]?: Set<Handler<M[K]>> } = {};

  on<E extends keyof M>(event: E, handler: Handler<M[E]>): () => void {
    (this.handlers[event] ??= new Set()).add(handler);
    // Retorna unsubscribe (patrón disposer)
    return () => this.handlers[event]?.delete(handler);
  }

  // Overload: emit síncrono y emitAwait
  emit<E extends keyof M>(event: E, payload: M[E]): void {
    this.handlers[event]?.forEach((h) => void h(payload));
  }

  async emitAwait<E extends keyof M>(event: E, payload: M[E]): Promise<void> {
    const set = this.handlers[event];
    if (!set) return;
    await Promise.all([...set].map((h) => h(payload)));
  }

  // Tipo de retorno derivado: garantiza que solo eventos declarados existan
  once<E extends keyof M>(event: E): Promise<M[E]> {
    return new Promise((resolve) => {
      const off = this.on(event, (p) => {
        off();
        resolve(p);
      });
    });
  }
  
}