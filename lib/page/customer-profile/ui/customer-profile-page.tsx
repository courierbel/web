'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Building2, MapPin, UserRound, Wallet } from 'lucide-react';

import { useAppSelector } from '@/lib/app/store/hooks';
import { formatRoutePrice } from '@/lib/entity/route';
import { ROUTES } from '@/lib/shared/config/routes';
import { cn } from '@/lib/shared/lib/cn';
import { formatPhone } from '@/lib/shared/lib/format-phone';
import { InfoRow, SectionCard } from '@/lib/shared/ui/card';
import { PageContainer } from '@/lib/shared/ui/layout';
import { PageState } from '@/lib/shared/ui/state';
import { ThemePreferenceControl } from '@/lib/features/theme-preference';
import { CustomerSenderDataManager } from '@/lib/widgets/customer-sender-data-manager';

import { CustomerProfileMobile } from './customer-profile-mobile';
import { LegalDataSection } from './legal-data-section';

type ProfileTab = 'general' | 'legal' | 'sender' | 'balance';

const TABS: Array<{
  id: ProfileTab;
  label: string;
  shortLabel: string;
  icon: typeof UserRound;
}> = [
  { id: 'general', label: 'Общая информация', shortLabel: 'Общее', icon: UserRound },
  { id: 'legal', label: 'Юридическая информация', shortLabel: 'Юр. данные', icon: Building2 },
  { id: 'sender', label: 'Данные отправки посылок', shortLabel: 'Отправка', icon: MapPin },
  { id: 'balance', label: 'Баланс', shortLabel: 'Баланс', icon: Wallet },
];

function CustomerProfileDesktop() {
  const profile = useAppSelector((state) => state.user.profile);
  const [activeTab, setActiveTab] = useState<ProfileTab>('general');

  if (!profile || profile.role !== 'CUSTOMER') {
    return null;
  }

  const { customer } = profile;

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <header className="shrink-0 border-b border-gray-200 bg-background px-4 py-2.5 md:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-lg font-bold text-gray-900">Профиль</h1>

          <div className="flex flex-wrap items-center gap-1 rounded-control border border-gray-200 bg-background p-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  aria-pressed={isActive}
                  className={cn(
                    'inline-flex h-control items-center gap-1.5 rounded-control px-2.5 text-xs font-bold transition md:h-control-sm sm:px-3 sm:text-sm',
                    isActive
                      ? 'bg-primary-tint text-primary'
                      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700',
                  )}
                  onClick={() => setActiveTab(tab.id)}
                  type="button"
                >
                  <Icon className="size-3.5 shrink-0" />
                  <span className="hidden lg:inline">{tab.label}</span>
                  <span className="lg:hidden">{tab.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <PageContainer>
        {activeTab === 'general' ? (
          <div className="flex flex-col gap-4">
            <SectionCard title="Общая информация">
              <dl className="grid gap-4 sm:grid-cols-2">
                <InfoRow label="Название" missingNote="нет названия" value={customer.title} />
                <InfoRow
                  label="Телефон"
                  missingNote="нет телефона"
                  value={formatPhone(profile.phone)}
                />
                <InfoRow label="Customer ID" missingNote="нет id" value={`#${customer.id}`} />
                <InfoRow label="User ID" missingNote="нет id" value={`#${profile.id}`} />
              </dl>
            </SectionCard>
            <SectionCard title="Оформление">
              <ThemePreferenceControl />
            </SectionCard>
          </div>
        ) : null}

        {activeTab === 'legal' ? (
          <SectionCard icon={<Building2 className="size-4" />} title="Юридическая информация">
            <LegalDataSection legal={customer.legalData} />
          </SectionCard>
        ) : null}

        {activeTab === 'sender' ? (
          <SectionCard icon={<MapPin className="size-4" />} title="Данные отправки посылок">
            <CustomerSenderDataManager />
          </SectionCard>
        ) : null}

        {activeTab === 'balance' ? (
          <SectionCard icon={<Wallet className="size-4" />} title="Баланс">
            <p className="text-3xl font-bold text-gray-900">
              {formatRoutePrice(profile.balance)}
            </p>
            <p className="mt-2 text-sm text-gray-500">Текущий баланс лицевого счёта</p>
            <Link
              className="mt-4 inline-flex text-sm font-bold text-primary hover:underline"
              href={ROUTES.transactions}
            >
              История транзакций
            </Link>
          </SectionCard>
        ) : null}
      </PageContainer>
    </div>
  );
}

export function CustomerProfilePage() {
  const profile = useAppSelector((state) => state.user.profile);

  if (!profile) {
    return <PageState className="md:px-6">Загрузка профиля...</PageState>;
  }

  if (profile.role !== 'CUSTOMER') {
    return (
      <PageState className="md:px-6">Страница профиля доступна только клиентам.</PageState>
    );
  }

  return (
    <>
      <div className="h-full md:hidden">
        <CustomerProfileMobile profile={profile} />
      </div>
      <div className="hidden h-full md:block">
        <CustomerProfileDesktop />
      </div>
    </>
  );
}
