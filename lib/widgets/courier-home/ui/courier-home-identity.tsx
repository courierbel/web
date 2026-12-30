'use client';

import type { ReactNode } from 'react';

import type { CourierShiftStatus } from '@/lib/entity/user';
import { cn } from '@/lib/shared/lib/cn';

import {
  firstNameFromTitle,
  initialsFromTitle,
} from '../lib/courier-home-format';

type CourierHomeIdentityProps = {
  title: string | null | undefined;
  shiftStatus: CourierShiftStatus;
  actions?: ReactNode;
  compact?: boolean;
};

function statusLabel(shiftStatus: CourierShiftStatus): string {
  if (shiftStatus === 'BREAK') {
    return 'На перерыве';
  }
  if (shiftStatus === 'ONLINE') {
    return 'Ты в эфире';
  }
  return 'Ты сейчас офлайн';
}

export function CourierHomeIdentity({
  title,
  shiftStatus,
  actions,
  compact = false,
}: CourierHomeIdentityProps) {
  const firstName = firstNameFromTitle(title);
  const initials = initialsFromTitle(title);
  const isOnShift = shiftStatus === 'ONLINE' || shiftStatus === 'BREAK';

  return (
    <div
      className={cn(
        'flex gap-3',
        compact ? 'items-center' : 'flex-col sm:flex-row sm:items-center',
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div
          className={cn(
            'flex shrink-0 items-center justify-center rounded-full bg-background font-extrabold text-heading shadow-card',
            compact ? 'size-10 text-sm' : 'size-12 text-base',
          )}
        >
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-gray-500">Привет, {firstName}!</p>
          <div className="mt-0.5 flex items-center gap-2">
            {isOnShift ? (
              <span
                aria-hidden
                className={cn(
                  'size-2 shrink-0 rounded-full',
                  shiftStatus === 'BREAK' ? 'bg-warning' : 'bg-success',
                )}
              />
            ) : null}
            <h1
              className={cn(
                'font-extrabold text-gray-900',
                compact ? 'text-lg leading-6' : 'text-xl leading-7',
              )}
            >
              {statusLabel(shiftStatus)}
            </h1>
          </div>
        </div>
      </div>
      {actions ? (
        <div
          className={cn(
            'flex shrink-0 items-center gap-2',
            compact ? 'ml-auto' : 'sm:ml-auto',
          )}
        >
          {actions}
        </div>
      ) : null}
    </div>
  );
}
