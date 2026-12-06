export type Disposable = { dispose: () => void };

export type DisposeBag = {
  add: <T extends Disposable>(item: T) => T;
  dispose: () => void;
  readonly disposed: boolean;
  readonly size: number;
};

/** Tracks GPU resources. `dispose` is safe to call more than once. */
export function createDisposeBag(): DisposeBag {
  const items: Disposable[] = [];
  let disposed = false;
  return {
    add(item) {
      if (disposed) {
        item.dispose();
        return item;
      }
      items.push(item);
      return item;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const item of items) item.dispose();
      items.length = 0;
    },
    get disposed() {
      return disposed;
    },
    get size() {
      return items.length;
    },
  };
}
