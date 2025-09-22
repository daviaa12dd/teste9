'use client';
import React, { useState } from 'react';

const Root = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}>(({ children, checked: checkedProp, onCheckedChange, onClick, ...props }, ref) => {
  const [internalChecked, setInternalChecked] = useState(checkedProp ?? false);
  const checked = checkedProp ?? internalChecked;
  const setChecked = onCheckedChange ?? setInternalChecked;

  return (
    <button 
      ref={ref} 
      role="checkbox" 
      aria-checked={checked}
      onClick={(e) => { 
        onClick?.(e); 
        setChecked(!checked); 
      }}
      style={{
        width: '1rem',
        height: '1rem',
        border: '1px solid #ccc',
        borderRadius: '0.25rem',
        backgroundColor: checked ? '#007acc' : 'white',
        color: 'white',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
      {...props}
    >
      {children}
    </button>
  );
});

const Indicator = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ children, ...props }, ref) => (
    <span ref={ref} {...props}>{children || '✓'}</span>
  )
);

export { Root, Indicator };