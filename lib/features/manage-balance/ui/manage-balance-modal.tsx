'use client';

import axios from 'axios';
import { useEffect, useState } from 'react';

import { bynToKopecks, formatRoutePrice } from '@/lib/entity/route';
import {
  createTransactionForUserRequest,
  TRANSACTION_TYPE_LABELS,
  type Transaction,
  type TransactionType,
} from '@/lib/entity/transaction';
import { Button } from '@/lib/shared/ui/button';
import { FormField, Input, Select } from '@/lib/shared/ui/input';
import { Modal } from '@/lib/shared/ui/modal';

const MANAGEABLE_TYPES = ['DEPOSIT', 'WITHDRAWAL', 'PENALTY'] as const satisfies readonly TransactionType[];

type ManageableType = (typeof MANAGEABLE_TYPES)[number];

type ManageBalanceModalProps = {
  userId: number;
  balance: number;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (transaction: Transaction) => void;
};

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === 'string' && message.length > 0) {
      return message;
    }
    if (Array.isArray(message) && message.length > 0) {
      return String(message[0]);
    }
    if (error.message) {
      return error.message;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

export function ManageBalanceModal({
  userId,
  balance,
  isOpen,
  onClose,
  onSuccess,
}: ManageBalanceModalProps) {
  const [type, setType] = useState<ManageableType>('DEPOSIT');
  const [amountByn, setAmountByn] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setType('DEPOSIT');
    setAmountByn('');
    setDescription('');
    setError(null);
    setIsSubmitting(false);
  }, [isOpen]);

  const handleSubmit = async () => {
    const amount = bynToKopecks(amountByn);
    const trimmedDescription = description.trim();

    if (amount == null || amount <= 0) {
      setError('Укажите сумму больше 0');
      return;
    }

    if (!trimmedDescription) {
      setError('Укажите описание');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const transaction = await createTransactionForUserRequest(userId, {
        type,
        amount,
        description: trimmedDescription,
      });
      onSuccess(transaction);
    } catch (submitError) {
      setError(getErrorMessage(submitError, 'Не удалось изменить баланс'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      description={`Текущий баланс: ${formatRoutePrice(balance)}`}
      footer={
        <>
          <Button disabled={isSubmitting} onClick={onClose} size="sm" variant="secondary">
            Отмена
          </Button>
          <Button disabled={isSubmitting} onClick={() => void handleSubmit()} size="sm">
            {isSubmitting ? 'Сохранение…' : 'Применить'}
          </Button>
        </>
      }
      onClose={() => {
        if (isSubmitting) {
          return;
        }
        onClose();
      }}
      open={isOpen}
      title="Управление балансом"
    >
      <div className="space-y-4">
        <FormField label="Тип операции" required>
          {({ id, describedBy }) => (
            <Select
              aria-describedby={describedBy}
              disabled={isSubmitting}
              id={id}
              onChange={(event) => setType(event.target.value as ManageableType)}
              value={type}
            >
              {MANAGEABLE_TYPES.map((option) => (
                <option key={option} value={option}>
                  {TRANSACTION_TYPE_LABELS[option]}
                </option>
              ))}
            </Select>
          )}
        </FormField>

        <FormField hint="В BYN" label="Сумма" required>
          {({ id, describedBy }) => (
            <Input
              aria-describedby={describedBy}
              disabled={isSubmitting}
              id={id}
              inputMode="decimal"
              onChange={(event) => setAmountByn(event.target.value)}
              placeholder="0.00"
              value={amountByn}
            />
          )}
        </FormField>

        <FormField label="Описание" required>
          {({ id, describedBy }) => (
            <Input
              aria-describedby={describedBy}
              disabled={isSubmitting}
              id={id}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Причина операции"
              value={description}
            />
          )}
        </FormField>

        {error ? (
          <p className="text-sm text-error" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </Modal>
  );
}
