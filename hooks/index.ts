import React, { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { proxy, useSnapshot } from "valtio";

import type { RefObject } from "react";
import type { File, Folder } from "@/types/db";

// Define a simple User type to replace next-auth dependency
export type User = {
  id?: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

// App State Management
export type AppState = {
  user: User | null;
  files: File[];
  folders: Folder[];
};

export type AppAction = {
  addFile: (file: File) => void;
  updateFile: (fileId: string, data: Partial<File>) => void;
  deleteFile: (fileId: string) => void;

  addFolder: (folder: Folder) => void;
  updateFolder: (folderId: string, data: Partial<Folder>) => void;
  deleteFolder: (folderId: string) => void;
};

export const store = proxy<AppState & AppAction>({
  user: null,
  files: [],
  folders: [],

  addFile(file) {
    store.files.push(file);
  },
  updateFile(fileId, data) {
    store.files = store.files.map((f) =>
      f.id === fileId ? { ...f, ...data } : f,
    );
  },
  deleteFile(id) {
    store.files = store.files.filter((f) => f.id !== id);
  },

  addFolder(folder) {
    store.folders.push(folder);
  },
  updateFolder(folderId, data) {
    store.folders = store.folders.map((f) =>
      f.id === folderId ? { ...f, ...data } : f,
    );
  },
  deleteFolder(id) {
    store.folders = store.folders.filter((f) => f.id !== id);
  },
});

export function setStore(newState: AppState) {
  store.user = newState.user;
  store.files = newState.files;
  store.folders = newState.folders;
}

export type Store = typeof store;

export const AppStateContext = React.createContext<Store | null>(null);

export function useAppState() {
  const context = React.useContext(AppStateContext);
  if (!context) {
    throw new Error("Cannot use `useAppState` outside of a `StoreProvider`");
  }
  return useSnapshot(context);
}

// Isomorphic Layout Effect Hook
export const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

// Is Mounted Hook
export function useIsMounted() {
  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  return useCallback(() => isMounted.current, []);
}

// Event Listener Hook overloads
function useEventListener<K extends keyof MediaQueryListEventMap>(
  eventName: K,
  handler: (event: MediaQueryListEventMap[K]) => void,
  element: RefObject<MediaQueryList>,
  options?: boolean | AddEventListenerOptions,
): void;

function useEventListener<K extends keyof WindowEventMap>(
  eventName: K,
  handler: (event: WindowEventMap[K]) => void,
  element?: undefined,
  options?: boolean | AddEventListenerOptions,
): void;

function useEventListener<
  K extends keyof HTMLElementEventMap,
  T extends HTMLElement = HTMLDivElement,
>(
  eventName: K,
  handler: (event: HTMLElementEventMap[K]) => void,
  element: RefObject<T>,
  options?: boolean | AddEventListenerOptions,
): void;

function useEventListener<K extends keyof DocumentEventMap>(
  eventName: K,
  handler: (event: DocumentEventMap[K]) => void,
  element: RefObject<Document>,
  options?: boolean | AddEventListenerOptions,
): void;

function useEventListener<
  KW extends keyof WindowEventMap,
  KH extends keyof HTMLElementEventMap,
  KM extends keyof MediaQueryListEventMap,
  T extends HTMLElement | MediaQueryList | void = void,
>(
  eventName: KW | KH | KM,
  handler: (
    event:
      | WindowEventMap[KW]
      | HTMLElementEventMap[KH]
      | MediaQueryListEventMap[KM]
      | Event,
  ) => void,
  element?: RefObject<T>,
  options?: boolean | AddEventListenerOptions,
) {
  const savedHandler = useRef(handler);

  useIsomorphicLayoutEffect(() => {
    savedHandler.current = handler;
  }, [handler]);

  useEffect(() => {
    const targetElement: T | Window = element?.current ?? window;

    if (!(targetElement && targetElement.addEventListener)) return;

    const listener: typeof handler = (event) => savedHandler.current(event);

    targetElement.addEventListener(eventName, listener, options);

    return () => {
      targetElement.removeEventListener(eventName, listener, options);
    };
  }, [eventName, element, options]);
}

export { useEventListener };
