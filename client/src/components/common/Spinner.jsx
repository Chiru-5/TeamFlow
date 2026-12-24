import React from 'react';

export function Spinner({ size = 'md', className = '' }) {
  const sizeMap = {
    sm: 'w-4 h-4 border-2',
    md: 'w-7 h-7 border-2',
    lg: 'w-10 h-10 border-[3px]',
  };
  return (
    <div
      role="status"
      aria-label="Loading"
      className={`rounded-full border-indigo-600 border-t-transparent animate-spin ${sizeMap[size]} ${className}`}
    />
  );
}
