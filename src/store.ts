export type Listener = () => void;

export class Store<T> {
  private listeners: Set<Listener>;
  private value: T;

  constructor(initialValue: T) {
    this.listeners = new Set();
    this.value = initialValue;
  }

  get() {
    return this.value;
  }

  set(value: T) {
    this.value = value;
    this.notify();
  }

  private notify() {
    this.listeners.forEach((cb) => cb());
  }

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}
