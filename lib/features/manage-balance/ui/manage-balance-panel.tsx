'use client';

import { useState } from 'react';
import { History, Wallet } from 'lucide-react';

import { formatRoutePrice } from '@/lib/entity/route';
import type { Transaction } from '@/lib/entity/transaction';
import { ROUTES } from '@/lib/shared/config/routes';
import { Button } from '@/lib/shared/ui/button';
import { SectionCard } from '@/lib/shared/ui/card';

import { ManageBalanceModal } from './manage-balance-modal';

type ManageBalancePanelProps = {
  userId: number;
  balance: number;
  onBalanceUpdated: (transaction: Transaction) => void;
};

export function ManageBalancePanel({
  userId,
  balance,
  onBalanceUpdated,
}: ManageBalancePanelProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <SectionCard icon={<Wallet className="size-4" />} title="Баланс">
        <p className="text-2xl font-bold tracking-tight text-gray-900">
          {formatRoutePrice(balance)}
        </p>
        <p className="mt-1 text-sm text-gray-500">Текущий баланс лицевого счёта</p>

        <div className="mt-4 flex flex-col gap-2">
          <Button onClick={() => setIsModalOpen(true)} size="sm">
            Изменить баланс
          </Button>
          <Button href={ROUTES.transactions} size="sm" variant="secondary">
            <History className="size-3.5" />
            История транзакций
          </Button>
        </div>
      </SectionCard>

      <ManageBalanceModal
        balance={balance}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={(transaction) => {
          setIsModalOpen(false);
          onBalanceUpdated(transaction);
        }}
        userId={userId}
      />
    </>
  );
}
