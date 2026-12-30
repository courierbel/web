'use client';

import { X } from 'lucide-react';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { cn } from '@/lib/shared/lib/cn';
import { IconButton } from '@/lib/shared/ui/button';

const CLOSE_MS = 200;

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'md' | 'lg';
  mobile?: 'sheet' | 'fullscreen' | 'center';
  className?: string;
  bodyClassName?: string;
};

function useModalPresence(open: boolean, duration = CLOSE_MS) {
  const [present, setPresent] = useState(open);
  const [visible, setVisible] = useState(false);

  if (open && !present) {
    setPresent(true);
  }

  if (!open && visible) {
    setVisible(false);
  }

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const ms = reduceMotion ? 0 : duration;

    if (open) {
      let innerFrame = 0;
      const outerFrame = requestAnimationFrame(() => {
        if (ms === 0) {
          setVisible(true);
          return;
        }
        innerFrame = requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        cancelAnimationFrame(outerFrame);
        cancelAnimationFrame(innerFrame);
      };
    }

    const timeout = window.setTimeout(() => setPresent(false), ms);
    return () => window.clearTimeout(timeout);
  }, [open, duration]);

  return { present, visible };
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  mobile = 'sheet',
  className,
  bodyClassName,
}: ModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const { present, visible } = useModalPresence(open);
  const isCenter = mobile === 'center';

  useEffect(() => {
    if (!present) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [present]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open && present) panelRef.current?.focus();
  }, [open, present]);

  if (!present) return null;

  return (
    <div
      className={cn(
        'fixed inset-0 z-modal flex justify-center',
        isCenter
          ? 'items-center p-4'
          : 'items-end p-0 sm:items-center sm:p-4',
      )}
    >
      <button
        type="button"
        aria-label="Закрыть"
        className={cn(
          'absolute inset-0 bg-overlay backdrop-blur-[2px] transition-opacity duration-200 ease-out motion-reduce:transition-none',
          visible ? 'opacity-100' : 'opacity-0',
        )}
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'relative flex w-full max-h-[90dvh] flex-col overflow-hidden border border-border bg-background shadow-overlay outline-none',
          'transition duration-200 ease-out motion-reduce:transition-none',
          isCenter
            ? size === 'lg'
              ? 'max-w-lg'
              : 'max-w-md'
            : size === 'lg'
              ? 'sm:max-w-lg'
              : 'sm:max-w-md',
          visible
            ? 'translate-y-0 scale-100 opacity-100'
            : isCenter || mobile === 'fullscreen'
              ? 'scale-95 opacity-0'
              : 'translate-y-full opacity-100 sm:translate-y-0 sm:scale-95 sm:opacity-0',
          mobile === 'fullscreen' &&
            'h-dvh max-h-dvh rounded-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] sm:h-auto sm:max-h-[90dvh] sm:rounded-card sm:pt-0 sm:pb-0',
          mobile === 'sheet' &&
            'rounded-t-card-lg pb-[env(safe-area-inset-bottom)] sm:rounded-card sm:pb-0',
          isCenter && 'rounded-card',
          className,
        )}
      >
        <div
          className={cn(
            'flex shrink-0 justify-between gap-3 border-b border-gray-100 px-5 py-4',
            description ? 'items-start' : 'items-center',
          )}
        >
          <div className="min-w-0">
            <h2 id={titleId} className="text-base leading-none font-bold text-gray-900">
              {title}
            </h2>
            {description ? (
              <p className="mt-1 text-sm text-gray-500">{description}</p>
            ) : null}
          </div>
          <IconButton aria-label="Закрыть" onClick={onClose} className="border-0 text-gray-400">
            <X className="size-4" />
          </IconButton>
        </div>
        {children != null && children !== false ? (
          <div className={cn('min-h-0 flex-1 overflow-y-auto px-5 py-4', bodyClassName)}>
            {children}
          </div>
        ) : null}
        {footer ? (
          <div className="flex shrink-0 justify-end gap-2 border-t border-gray-100 bg-gray-50/80 px-5 py-4">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
