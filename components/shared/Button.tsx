import React from 'react';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

const variantClasses: Record<Variant, string> = {
  primary: 'bg-[#667eea] text-white hover:bg-[#5a6fd8]',
  secondary: 'bg-gray-100 text-[#333] hover:bg-gray-200',
  danger: 'bg-[#e74c3c] text-white hover:bg-[#d44133]',
  ghost: 'bg-transparent text-[#333] hover:bg-gray-100',
};

export function Button({
  children,
  variant = 'primary',
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={`rounded-md px-4 py-2 text-sm font-medium transition-shadow hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
