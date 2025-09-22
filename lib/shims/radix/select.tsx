'use client';
import React, { createContext, useContext, useState } from 'react';

interface SelectContextType {
  value?: string;
  onValueChange?: (value: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
}

const SelectContext = createContext<SelectContextType>({ open: false, setOpen: () => {} });

const Root = ({ children, value, onValueChange, ...props }: React.PropsWithChildren & { 
  value?: string; 
  onValueChange?: (value: string) => void;
}) => {
  const [open, setOpen] = useState(false);
  
  return (
    <SelectContext.Provider value={{ value, onValueChange, open, setOpen }}>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        {children}
      </div>
    </SelectContext.Provider>
  );
};

const Trigger = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ children, onClick, ...props }, ref) => {
    const { open, setOpen } = useContext(SelectContext);
    return (
      <button 
        ref={ref} 
        onClick={(e) => { onClick?.(e); setOpen(!open); }}
        style={{ 
          padding: '0.5rem', 
          border: '1px solid #ccc', 
          borderRadius: '0.25rem',
          background: 'white',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}
        {...props}
      >
        {children}
      </button>
    );
  }
);

const Value = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement> & { placeholder?: string }>(
  ({ children, placeholder, ...props }, ref) => {
    const { value } = useContext(SelectContext);
    return (
      <span ref={ref} {...props}>
        {value || placeholder || 'Select...'}
      </span>
    );
  }
);

const Icon = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ children, ...props }, ref) => (
    <span ref={ref} {...props}>{children || '▼'}</span>
  )
);

const Portal = ({ children }: React.PropsWithChildren) => {
  const { open } = useContext(SelectContext);
  if (!open) return null;
  return <>{children}</>;
};

const Content = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ children, ...props }, ref) => (
    <div 
      ref={ref} 
      style={{ 
        position: 'absolute', 
        top: '100%', 
        left: 0, 
        right: 0,
        backgroundColor: 'white', 
        border: '1px solid #ccc', 
        borderRadius: '0.25rem',
        zIndex: 50,
        maxHeight: '200px',
        overflowY: 'auto'
      }}
      {...props}
    >
      {children}
    </div>
  )
);

const Viewport = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ children, ...props }, ref) => <div ref={ref} {...props}>{children}</div>
);

const Item = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { value?: string }>(
  ({ children, value, onClick, ...props }, ref) => {
    const { onValueChange, setOpen } = useContext(SelectContext);
    return (
      <div 
        ref={ref} 
        onClick={(e) => { 
          onClick?.(e); 
          if (value && onValueChange) {
            onValueChange(value);
            setOpen(false);
          }
        }}
        style={{ 
          padding: '0.5rem', 
          cursor: 'pointer'
        }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f0f0f0'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        {...props}
      >
        {children}
      </div>
    );
  }
);

const ItemText = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ children, ...props }, ref) => <span ref={ref} {...props}>{children}</span>
);

const ItemIndicator = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ children, ...props }, ref) => <span ref={ref} {...props}>{children || '✓'}</span>
);

export { Root, Trigger, Value, Icon, Portal, Content, Viewport, Item, ItemText, ItemIndicator };