"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

interface Subscription {
  status: "active" | "inactive" | "pending" | "cancelled";
  plan?: string;
}

interface SubscriptionModalContext {
  subscription: Subscription | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  openModal: () => void;
  closeModal: () => void;
}

const SubscriptionModalContext = createContext<SubscriptionModalContext | null>(
  null,
);

interface SubscriptionModalProviderProps {
  children: ReactNode;
}

export function SubscriptionModalProvider({
  children,
}: SubscriptionModalProviderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [subscription] = useState<Subscription>({
    status: "inactive",
    plan: "free",
  }); // Basic functional subscription

  const openModal = () => setIsOpen(true);
  const closeModal = () => setIsOpen(false);

  const value = {
    subscription,
    isOpen,
    setIsOpen,
    openModal,
    closeModal,
  };

  return (
    <SubscriptionModalContext.Provider value={value}>
      {children}
    </SubscriptionModalContext.Provider>
  );
}

export function useSubscriptionModal() {
  const context = useContext(SubscriptionModalContext);
  if (!context) {
    throw new Error(
      "useSubscriptionModal must be used within a SubscriptionModalProvider",
    );
  }
  return context;
}
