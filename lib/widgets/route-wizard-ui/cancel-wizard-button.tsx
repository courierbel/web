'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAppDispatch, useAppStore } from '@/lib/app/store/hooks';
import { cancelDraftWizard } from '@/lib/features/start-route';
import { Button } from '@/lib/shared/ui/button';
import { ConfirmModal } from '@/lib/shared/ui/modal';

type CancelWizardButtonProps = {
  disabled?: boolean;
  className?: string;
  /** Notifies the parent while the draft is being cancelled. */
  onCancellingChange?: (cancelling: boolean) => void;
};

export function CancelWizardButton({
  disabled = false,
  className,
  onCancellingChange,
}: CancelWizardButtonProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const [open, setOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const handleConfirm = async () => {
    setCancelling(true);
    onCancellingChange?.(true);
    try {
      await cancelDraftWizard(() => store.getState(), dispatch, (path) =>
        router.replace(path),
      );
      setOpen(false);
    } finally {
      setCancelling(false);
      onCancellingChange?.(false);
    }
  };

  return (
    <>
      <Button
        variant="secondary"
        className={className ?? 'w-full'}
        disabled={disabled || cancelling}
        onClick={() => setOpen(true)}
      >
        {cancelling ? 'Отмена…' : 'Отменить'}
      </Button>
      <ConfirmModal
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => void handleConfirm()}
        title="Отменить создание маршрута?"
        description="Черновик будет сброшен в приложении."
        confirmLabel="Отменить маршрут"
        cancelLabel="Продолжить"
        danger
        loading={cancelling}
      />
    </>
  );
}
