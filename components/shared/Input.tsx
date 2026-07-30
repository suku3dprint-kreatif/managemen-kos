import React from 'react';

export function Field({
  label,
  htmlFor,
  error,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string | null;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-3">
      <label htmlFor={htmlFor} className="mb-1 block text-xs font-medium text-gray-600">
        {label} {required && <span className="text-[#e74c3c]">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-[#e74c3c]">{error}</p>}
    </div>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-[5px] border border-gray-300 px-3 py-2 text-sm focus:border-[#667eea] focus:outline-none focus:ring-1 focus:ring-[#667eea] ${props.className ?? ''}`}
    />
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`w-full rounded-[5px] border border-gray-300 px-3 py-2 text-sm focus:border-[#667eea] focus:outline-none focus:ring-1 focus:ring-[#667eea] ${props.className ?? ''}`}
    />
  );
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-[5px] border border-gray-300 px-3 py-2 text-sm focus:border-[#667eea] focus:outline-none focus:ring-1 focus:ring-[#667eea] ${props.className ?? ''}`}
    />
  );
}
