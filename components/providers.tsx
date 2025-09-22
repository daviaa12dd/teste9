"use client";

import * as React from "react";
import { ThemeProvider } from "next-themes";

import type { ThemeProviderProps } from "next-themes";
import type { AppState } from "@/hooks";

import { AppStateContext, setStore, store } from "@/hooks";
import { SubscriptionModalProvider } from "./subscription-modal-provider";
import { TooltipProvider } from "./ui";

// Combined App State Provider
type AppStateProviderProps = React.PropsWithChildren<AppState>;

function AppStateProvider(props: AppStateProviderProps) {
  setStore(props);

  return (
    <AppStateContext.Provider value={store}>
      {props.children}
    </AppStateContext.Provider>
  );
}

// Main Providers Component
export const Providers: React.FC<
  React.PropsWithChildren<{
    theme?: ThemeProviderProps;
    initialState?: AppState;
  }>
> = ({ children, theme, initialState }) => {
  const appState: AppState = initialState || {
    user: null,
    files: [],
    folders: [],
  };

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
      {...theme}
    >
      <TooltipProvider>
        <SubscriptionModalProvider>
          <AppStateProvider {...appState}>{children}</AppStateProvider>
        </SubscriptionModalProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
};
