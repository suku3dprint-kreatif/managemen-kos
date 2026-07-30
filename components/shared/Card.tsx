import React from 'react';

export function Card({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-lg bg-white p-5 shadow ${className}`}>{children}</div>
  );
}

export function MetricCard({
  label,
  value,
  sub,
  accent = 'primary',
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: 'primary' | 'success' | 'warning' | 'danger';
}) {
  const accentMap: Record<string, string> = {
    primary: 'border-l-4 border-[#667eea]',
    success: 'border-l-4 border-[#27ae60]',
    warning: 'border-l-4 border-[#f39c12]',
    danger: 'border-l-4 border-[#e74c3c]',
  };
  return (
    <Card className={accentMap[accent]}>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p>
      <p className="mt-1 text-xl font-semibold text-[#333]">{value}</p>
      {sub && <p className="mt-1 text-xs text-gray-500">{sub}</p>}
    </Card>
  );
}
