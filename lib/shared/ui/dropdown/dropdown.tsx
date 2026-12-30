'use client';

import { useRef, type ReactNode } from 'react';

import { cn } from '@/lib/shared/lib/cn';
import { useOutsideClick } from '@/lib/shared/lib/hooks';

type DropdownProps = {
  open: boolean;
  onClose: () => void;
  trigger: ReactNode;
  children: ReactNode;
  align?: 'left' | 'right';
  className?: string;
  panelClassName?: string;
};

export function Dropdown({
  open,
  onClose,
  trigger,
  children,
  align = 'left',
  className,
  panelClassName,
}: DropdownProps) {
  const ref = useRef<HTMLDivElement>(null);
  useOutsideClick(ref, onClose, open);

  return (
    <div ref={ref} className={cn('relative', className)}>
      {trigger}
      {open ? (
        <div
          className={cn(
            'absolute top-[calc(100%+4px)] z-dropdown min-w-[200px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-card border border-gray-200 bg-background shadow-raised',
            align === 'left' ? 'left-0' : 'right-0',
            panelClassName,
          )}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

type FilterButtonProps = {
  active?: boolean;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  'aria-expanded'?: boolean;
};

export function FilterButton({
  active,
  children,
  className,
  onClick,
  'aria-expanded': ariaExpanded,
}: FilterButtonProps) {
  return (
    <button
      type="button"
      aria-expanded={ariaExpanded}
      onClick={onClick}
      className={cn(
        'inline-flex h-control items-center gap-1.5 rounded-control border px-2.5 text-xs font-bold transition md:h-control-sm',
        active
          ? 'border-primary/20 bg-primary-tint text-primary'
          : 'border-gray-200 bg-background text-gray-700 hover:bg-gray-50',
        className,
      )}
    >
      {children}
    </button>
  );
}
