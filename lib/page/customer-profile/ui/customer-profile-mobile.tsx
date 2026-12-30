'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Building2, ChevronRight, LogOut, MapPin, UserRound } from 'lucide-react';

import { useAppDispatch } from '@/lib/app/store/hooks';
import { clearCredentials } from '@/lib/entity/auth';
import { formatRoutePrice } from '@/lib/entity/route';
import { clearProfile, type UserProfile } from '@/lib/entity/user';
import { ROUTES } from '@/lib/shared/config/routes';
import { formatPhone } from '@/lib/shared/lib/format-phone';
import { Button } from '@/lib/shared/ui/button';
import { Card, InfoRow, SectionCard } from '@/lib/shared/ui/card';
import { DetailPageHeader, PageContainer } from '@/lib/shared/ui/layout';
import { ThemePreferenceControl } from '@/lib/features/theme-preference';
import { CustomerSenderDataManager } from '@/lib/widgets/customer-sender-data-manager';

import { LegalDataSection } from './legal-data-section';

type CustomerProfile = Extract<UserProfile, { role: 'CUSTOMER' }>;

type MobileSection = 'hub' | 'general' | 'legal' | 'sender';

const PROFILE_SECTIONS = [
  { id: 'general', label: 'Общая информация', icon: UserRound },
  { id: 'legal', label: 'Юридическая информация', icon: Building2 },
  { id: 'sender', label: 'Данные отправки посылок', icon: MapPin },
] as const;

type CustomerProfileMobileProps = {
  profile: CustomerProfile;
};

export function CustomerProfileMobile({ profile }: CustomerProfileMobileProps) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [section, setSection] = useState<MobileSection>('hub');
  const { customer } = profile;

  const handleLogout = () => {
    dispatch(clearCredentials());
    dispatch(clearProfile());
    router.replace(ROUTES.login);
  };

  if (section !== 'hub') {
    const title =
      section === 'general'
        ? 'Общая информация'
        : section === 'legal'
          ? 'Юридическая информация'
          : 'Данные отправки посылок';

    return (
      <div className="flex h-full min-h-0 flex-col overflow-hidden">
        <DetailPageHeader onBack={() => setSection('hub')} title={title} />
        <PageContainer className="pt-4 !pb-36">
          {section === 'general' ? (
            <SectionCard>
              <dl className="grid gap-4">
                <InfoRow
                  label="Название"
                  missingNote="нет названия"
                  value={customer.title}
                />
                <InfoRow
                  label="Телефон"
                  missingNote="нет телефона"
                  value={formatPhone(profile.phone)}
                />
                <InfoRow
                  label="Customer ID"
                  missingNote="нет id"
                  value={`#${customer.id}`}
                />
                <InfoRow label="User ID" missingNote="нет id" value={`#${profile.id}`} />
              </dl>
            </SectionCard>
          ) : null}

          {section === 'legal' ? (
            <SectionCard>
              <LegalDataSection legal={customer.legalData} />
            </SectionCard>
          ) : null}

          {section === 'sender' ? <CustomerSenderDataManager /> : null}
        </PageContainer>
      </div>
    );
  }

  return (
    <div className="h-full min-h-0 overflow-y-auto">
      <PageContainer className="flex flex-col gap-4 pt-4 !pb-36">
        <h1 className="text-lg font-bold text-gray-900">Профиль</h1>

        <Card>
          <h2 className="text-base font-bold text-gray-900">
            {customer.title || `Клиент #${customer.id}`}
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            {formatPhone(profile.phone) || profile.phone}
          </p>
        </Card>

        <Card>
          <p className="text-xs text-gray-400">Баланс</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {formatRoutePrice(profile.balance)}
          </p>
          <Link
            className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline"
            href={ROUTES.transactions}
          >
            История транзакций
            <ChevronRight className="size-4 shrink-0" />
          </Link>
        </Card>

        <nav
          aria-label="Разделы профиля"
          className="overflow-hidden rounded-card border border-border bg-background shadow-card"
        >
          {PROFILE_SECTIONS.map(({ id, label, icon: Icon }, index) => (
            <button
              key={id}
              className={`flex w-full items-center gap-3 px-4 py-3.5 text-left text-sm font-bold text-gray-900 transition hover:bg-gray-50 ${
                index > 0 ? 'border-t border-gray-100' : ''
              }`}
              onClick={() => setSection(id)}
              type="button"
            >
              <Icon className="size-4 shrink-0 text-primary" />
              <span className="min-w-0 flex-1">{label}</span>
              <ChevronRight className="size-4 shrink-0 text-gray-400" />
            </button>
          ))}
        </nav>

        <Card>
          <p className="text-xs font-bold tracking-label text-gray-500 uppercase">
            Оформление
          </p>
          <ThemePreferenceControl className="mt-3" />
        </Card>

        <Button
          className="inline-flex items-center justify-center gap-2"
          onClick={handleLogout}
          size="md"
          type="button"
          variant="danger"
        >
          <LogOut className="size-4" />
          Выйти из аккаунта
        </Button>
      </PageContainer>
    </div>
  );
}
