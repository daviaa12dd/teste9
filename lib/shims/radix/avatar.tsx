'use client';
import React from 'react';

const Root = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ children, ...props }, ref) => <span ref={ref} {...props}>{children}</span>
);

const Image = React.forwardRef<HTMLImageElement, React.ImgHTMLAttributes<HTMLImageElement>>(
  ({ ...props }, ref) => <img ref={ref} {...props} />
);

const Fallback = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ children, ...props }, ref) => <span ref={ref} {...props}>{children}</span>
);

export { Root, Image, Fallback };