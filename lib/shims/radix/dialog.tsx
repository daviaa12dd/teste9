'use client';
import React, { createContext, useContext, useState } from 'react';

interface DialogContextType {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const DialogContext = createContext<DialogContextType>({ open: false, setOpen: () => {} });

const Root = ({ children, ...props }: React.PropsWithChildren & { open?: boolean; onOpenChange?: (open: boolean) => void }) => {
  const [internalOpen, setInternalOpen] = useState(props.open ?? false);
  const open = props.open ?? internalOpen;
  const setOpen = props.onOpenChange ?? setInternalOpen;
  
  return (
    <DialogContext.Provider value={{ open, setOpen }}>
      {children}
    </DialogContext.Provider>
  );
};

const Trigger = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ children, onClick, ...props }, ref) => {
    const { setOpen } = useContext(DialogContext);
    return (
      <button 
        ref={ref} 
        onClick={(e) => { onClick?.(e); setOpen(true); }} 
        {...props}
      >
        {children}
      </button>
    );
  }
);

const Portal = ({ children }: React.PropsWithChildren) => {
  const { open } = useContext(DialogContext);
  if (!open) return null;
  return <>{children}</>;
};

const Overlay = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ children, onClick, ...props }, ref) => {
    const { setOpen } = useContext(DialogContext);
    return (
      <div 
        ref={ref} 
        onClick={(e) => { onClick?.(e); setOpen(false); }}
        style={{ 
          position: 'fixed', 
          inset: 0, 
          backgroundColor: 'rgba(0,0,0,0.5)', 
          zIndex: 50 
        }}
        {...props}
      >
        {children}
      </div>
    );
  }
);

const Content = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ children, ...props }, ref) => (
    <div 
      ref={ref} 
      style={{ 
        position: 'fixed', 
        left: '50%', 
        top: '50%', 
        transform: 'translate(-50%, -50%)', 
        backgroundColor: 'white', 
        padding: '1rem', 
        borderRadius: '0.5rem',
        zIndex: 51,
        minWidth: '300px'
      }}
      {...props}
    >
      {children}
    </div>
  )
);

const Header = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ children, ...props }, ref) => (
    <div ref={ref} style={{ marginBottom: '1rem' }} {...props}>{children}</div>
  )
);

const Title = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ children, ...props }, ref) => (
    <h2 ref={ref} style={{ fontSize: '1.25rem', fontWeight: 'bold' }} {...props}>{children}</h2>
  )
);

const Description = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ children, ...props }, ref) => (
    <p ref={ref} style={{ color: '#666', marginTop: '0.5rem' }} {...props}>{children}</p>
  )
);

const Close = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ children, onClick, ...props }, ref) => {
    const { setOpen } = useContext(DialogContext);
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

export { Root, Trigger, Portal, Overlay, Content, Header, Title, Description, Close };