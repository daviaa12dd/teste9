'use client';
import React from 'react';

export const Slot = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ children, ...props }, ref) => <div ref={ref as any} {...props}>{children}</div>
);