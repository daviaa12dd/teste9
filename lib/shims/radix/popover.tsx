'use client';
import React, { createContext, useContext, useState } from 'react';

interface PopoverContextType {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const PopoverContext = createContext<PopoverContextType>({ open: false, setOpen: () => {} });

const Root = ({ children }: React.PropsWithChildren) => {
  const [open, setOpen] = useState(false);
  return (
    <PopoverContext.Provider value={{ open, setOpen }}>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        {children}
      </div>
    </PopoverContext.Provider>
  );
};

const Trigger = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ children, onClick, ...props }, ref) => {
    const { open, setOpen } = useContext(PopoverContext);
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
  const { open } = useContext(PopoverContext);
  if (!open) return null;
  return <>{children}</>;
};

const Content = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & {
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
}>(({ children, side = 'bottom', align = 'center', ...props }, ref) => (
  <div 
    ref={ref} 
    style={{ 
      position: 'absolute', 
      ...(side === 'bottom' && { top: '100%' }),
      ...(side === 'top' && { bottom: '100%' }),
      ...(side === 'right' && { left: '100%' }),
      ...(side === 'left' && { right: '100%' }),
      ...(align === 'start' && { left: 0 }),
      ...(align === 'center' && { left: '50%', transform: 'translateX(-50%)' }),
      ...(align === 'end' && { right: 0 }),
      backgroundColor: 'white', 
      border: '1px solid #ccc', 
      borderRadius: '0.5rem',
      zIndex: 50,
      padding: '1rem',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      minWidth: '200px'
    }}
    {...props}
  >
    {children}
  </div>
));

const Close = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ children, onClick, ...props }, ref) => {
    const { setOpen } = useContext(PopoverContext);
    return (
      <button 
        ref={ref} 
        onClick={(e) => { onClick?.(e); setOpen(false); }}
        {...props}
      >
        {children}
      </button>
    );
  }
);

export { Root, Trigger, Portal, Content, Close };