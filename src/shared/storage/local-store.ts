import { useEffect, useRef, useState } from 'react';

type AsyncStorageLike = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
};

let cachedAsyncStorage: AsyncStorageLike | null | undefined = undefined;

function getNativeAsyncStorage(): AsyncStorageLike | null {
  if (cachedAsyncStorage !== undefined) return cachedAsyncStorage;
  try {
    const isReactNative =
      typeof navigator !== 'undefined' &&
      (navigator as unknown as { product?: string }).product === 'ReactNative';
    if (!isReactNative) {
      cachedAsyncStorage = null;
      return null;
    }
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require('@react-native-async-storage/async-storage');
    cachedAsyncStorage = (mod?.default || mod) as AsyncStorageLike;
    return cachedAsyncStorage;
  } catch {
    cachedAsyncStorage = null;
    return null;
  }
}

function hasWebStorage(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
}

export function loadPersistedState<T>(key: string, fallback: T): T {
  if (hasWebStorage()) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

export async function readStorageItem(key: string): Promise<string | null> {
  const native = getNativeAsyncStorage();
  if (native) {
    try {
      return await native.getItem(key);
    } catch {
      return null;
    }
  }
  if (hasWebStorage()) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  return null;
}

export async function writeStorageItem(key: string, value: string): Promise<void> {
  const native = getNativeAsyncStorage();
  if (native) {
    try {
      await native.setItem(key, value);
    } catch {
      // Ignore native write errors
    }
    return;
  }
  if (hasWebStorage()) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore quota errors
    }
  }
}

export function savePersistedState<T>(key: string, value: T): void {
  void writeStorageItem(key, JSON.stringify(value));
}

export function usePersistedState<T>(
  key: string,
  initialValue: T
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => loadPersistedState<T>(key, initialValue));
  const hydratedRef = useRef<boolean>(hasWebStorage());

  useEffect(() => {
    let mounted = true;
    if (!hydratedRef.current) {
      void readStorageItem(key).then((raw) => {
        if (!mounted) return;
        if (raw) {
          try {
            setState(JSON.parse(raw) as T);
          } catch {
            // Keep fallback on corrupt payload
          }
        }
        hydratedRef.current = true;
      });
    }
    return () => {
      mounted = false;
    };
  }, [key]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    savePersistedState(key, state);
  }, [key, state]);

  return [state, setState];
}
