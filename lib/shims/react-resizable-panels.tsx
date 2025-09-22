'use client';
import React from 'react';

export const PanelGroup = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ children, ...props }, ref) => <div ref={ref} style={{ display: 'flex', height: '100%' }} {...props}>{children}</div>
);

export const Panel = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ children, ...props }, ref) => <div ref={ref} style={{ flex: 1 }} {...props}>{children}</div>
);

export const PanelResizeHandle = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ children, ...props }, ref) => <div ref={ref} style={{ width: '2px', background: '#ccc' }} {...props}>{children}</div>
);