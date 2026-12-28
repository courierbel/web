'use client';

import { Truck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import { login, selectIsAuthenticated } from '@/lib/entity/auth';
import { ROUTES } from '@/lib/shared/config/routes';
import {
  formatByPhone,
  isByPhoneComplete,
  resolvePhoneDigitsInput,
} from '@/lib/shared/lib/phone';
import { Button } from '@/lib/shared/ui/button';
import { Card } from '@/lib/shared/ui/card';
import { FormField, Input, PhoneInput } from '@/lib/shared/ui/input';

export function LoginPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const phoneDisplay =
    phone.length > 0 ? formatByPhone(phone).replace('+375 ', '') : '';
  const canSubmit = isByPhoneComplete(phone) && password.length > 0;

  useEffect(() => {
    if (isAuthenticated) {
      router.replace(ROUTES.home);
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canSubmit || isSubmitting) {
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await dispatch(login({ phone, password })).unwrap();
      router.replace(ROUTES.home);
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Не удалось войти');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-page px-4 py-12">
      <Card className="w-full max-w-md p-6 sm:p-8" size="lg">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-primary">
            <Truck className="size-6 text-white" strokeWidth={2.25} />
          </div>
          <p className="text-xl font-bold tracking-tight text-midnight">Курьеръ</p>
          <h1 className="mt-5 text-2xl font-bold text-gray-900">Вход</h1>
          <p className="mt-2 text-sm text-gray-500">
            Введите телефон и пароль, чтобы продолжить
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <FormField label="Телефон" required>
            {({ id }) => (
              <PhoneInput
                autoComplete="tel-national"
                id={id}
                name="phone"
                onChange={(event) =>
                  setPhone(
                    resolvePhoneDigitsInput(phone, `+375 ${event.target.value}`),
                  )
                }
                placeholder="(xx) xxx-xx-xx"
                required
                value={phoneDisplay}
              />
            )}
          </FormField>

          <FormField label="Пароль" required>
            {({ id }) => (
              <Input
                autoComplete="current-password"
                id={id}
                name="password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                required
                type="password"
                value={password}
              />
            )}
          </FormField>

          {error ? (
            <p
              className="rounded-control bg-error-tint px-4 py-3 text-sm text-error"
              role="alert"
            >
              {error}
            </p>
          ) : null}

          <Button
            className="w-full"
            disabled={!canSubmit || isSubmitting}
            size="lg"
            type="submit"
          >
            {isSubmitting ? 'Вход...' : 'Войти'}
          </Button>
        </form>
      </Card>
    </main>
  );
}
