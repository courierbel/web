import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react';

import { cn } from '@/lib/shared/lib/cn';

type DataTableProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

export function DataTable({ className, children, ...props }: DataTableProps) {
  return (
    <div
      className={cn(
        'h-full min-h-0 overflow-auto rounded-card border border-gray-200 bg-background shadow-card',
        className,
      )}
      {...props}
    >
      <table className="min-w-full border-collapse text-left">{children}</table>
    </div>
  );
}

export function DataTableHead({ children }: { children: ReactNode }) {
  return (
    <thead>
      <tr className="sticky top-0 z-sticky border-b border-gray-200 bg-gray-50">{children}</tr>
    </thead>
  );
}

export function DataTableTh({
  className,
  children,
  ...props
}: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={cn(
        'px-4 py-3 text-xs font-bold tracking-label text-gray-500 uppercase',
        className,
      )}
      {...props}
    >
      {children}
    </th>
  );
}

export function DataTableRow({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={cn(
        'border-b border-gray-100 transition hover:bg-gray-50',
        className,
      )}
      {...props}
    >
      {children}
    </tr>
  );
}

export function DataTableTd({
  className,
  children,
  truncate,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement> & { truncate?: boolean }) {
  return (
    <td className={cn('px-4 py-3 text-sm text-gray-700', className)} {...props}>
      {truncate ? (
        <div className="max-w-[220px] truncate">{children}</div>
      ) : (
        children
      )}
    </td>
  );
}
