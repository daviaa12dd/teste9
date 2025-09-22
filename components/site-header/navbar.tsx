"use client";

import React from "react";
import { useAppState } from "@/hooks";

export function Navbar() {
  const { user } = useAppState();

  return (
    <div className="flex h-14 items-center justify-between border-b px-4">
      <div className="flex items-center gap-2">
        {/* Navigation content will go here */}
      </div>

      <div className="flex items-center gap-2">
        {user && (
          <div className="text-sm text-muted-foreground">
            Welcome, {user.name || user.email}
          </div>
        )}
      </div>
    </div>
  );
}
