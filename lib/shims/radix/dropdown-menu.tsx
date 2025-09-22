'use client';
import React, { createContext, useContext, useState } from 'react';

interface DropdownContextType {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const DropdownContext = createContext<DropdownContextType>({ open: false, setOpen: () => {} });

const Root = ({ children }: React.PropsWithChildren) => {
  const [open, setOpen] = useState(false);
  return (
    <DropdownContext.Provider value={{ open, setOpen }}>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        {children}
      </div>
    </DropdownContext.Provider>
  );
};

const Trigger = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ children, onClick, ...props }, ref) => {
    const { open, setOpen } = useContext(DropdownContext);
    return (
      <button 
        ref={ref} 
        onClick={(e) => { onClick?.(e); setOpen(!open); }}
        {...props}
      >
        {children}
      </button>
    );
  }
);

const Portal = ({ children }: React.PropsWithChildren) => {
  const { open } = useContext(DropdownContext);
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
        backgroundColor: 'white', 
        border: '1px solid #ccc', 
        borderRadius: '0.25rem',
        zIndex: 50,
        minWidth: '160px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}
      {...props}
    >
      {children}
    </div>
  )
);

const Item = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ children, onClick, ...props }, ref) => {
    const { setOpen } = useContext(DropdownContext);
    return (
      <div 
        ref={ref} 
        onClick={(e) => { 
          onClick?.(e); 
          setOpen(false); 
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

const Separator = () => <hr style={{ margin: '0.25rem 0', border: 'none', borderTop: '1px solid #eee' }} />;

export { Root, Trigger, Portal, Content, Item, Separator };