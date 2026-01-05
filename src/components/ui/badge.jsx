import React from 'react';

const badgeVariants = {
  default: 'bg-blue-100 text-blue-800',
  outline: 'border border-gray-300 text-gray-700 bg-transparent',
  secondary: 'bg-gray-100 text-gray-800',
};

export function Badge({ 
  children, 
  variant = 'default',
  className = '',
  ...props 
}) {
  const baseClasses = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors';
  const variantClasses = badgeVariants[variant] || badgeVariants.default;
  
  return (
    <span
      className={`${baseClasses} ${variantClasses} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}

