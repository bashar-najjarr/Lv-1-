import React from 'react';
import { cn } from '@/lib/utils';

export const Progress: React.FC<{ value: number; barClassName?: string; className?: string }> = ({ value, barClassName, className }) => (
  <div className={cn('w-full h-3 rounded-md bg-muted overflow-hidden border border-border', className)}>
    <div
      className={cn('h-full transition-all', barClassName)}
      style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
    />
  </div>
);