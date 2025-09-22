"use client";

import React from "react";
import { AppStateContext, store } from "@/hooks";

interface AppStateProviderProps {
  children: React.ReactNode;
  user: {
    id: string;
    name: string;
    email: string;
  };
  files: Array<{
    data: string | null;
    id: string;
    createdAt: string;
    title: string;
    iconId: string;
    bannerUrl: string | null;
    inTrash: boolean;
    workspaceId: string | null;
    folderId: string | null;
  }>;
  folders: Array<{
    data: string | null;
    id: string;
    createdAt: string;
    title: string;
    iconId: string;
    bannerUrl: string | null;
    inTrash: boolean;
    workspaceId: string | null;
  }>;
}

export function AppStateProvider({
  children,
  user,
  files,
  folders,
}: AppStateProviderProps) {
  // Initialize store with provided data
  React.useEffect(() => {
    if (user) store.user = user;
    if (files) store.files = files;
    if (folders) store.folders = folders;
  }, [user, files, folders]);

  return (
    <AppStateContext.Provider value={store}>
      {children}
    </AppStateContext.Provider>
  );
}
