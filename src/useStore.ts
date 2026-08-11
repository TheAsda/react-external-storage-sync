import { useMemo, useSyncExternalStore } from 'react';
import type { Store } from './store';

export function useStore<T>(store: Store<T>) {
  // React recommends memoizing subscribe function
  const subscribe = useMemo(() => store.subscribe.bind(store), [store]);
  return useSyncExternalStore(
    subscribe,
    () => store.get(),
    () => store.get(),
  );
}
