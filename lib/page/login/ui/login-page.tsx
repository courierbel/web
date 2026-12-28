'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import { login, selectIsAuthenticated } from '@/lib/entity/auth';
import { ROUTES } from '@/lib/shared/config/routes';

export function LoginPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace(ROUTES.home);
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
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
    <main className="flex min-h-full items-center justify-center bg-primary px-4 py-12">
      <div className="w-full max-w-md rounded-card-lg border border-white/10 bg-midnight/40 p-8 shadow-raised backdrop-blur">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-white">Вход в Spryfin</h1>
          <p className="mt-2 text-sm text-white/70">Введите телефон и пароль для входа</p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <label className="block space-y-2">
            <span className="text-sm font-normal text-white/80">Телефон</span>
            <input
              autoComplete="tel"
              className="w-full rounded-control border border-white/10 bg-midnight/60 px-4 py-3 text-base text-white outline-none transition focus:border-white/40 focus:ring-2 focus:ring-white/60"
              name="phone"
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+375 (XX) XXX-XX-XX"
              required
              type="tel"
              value={phone}
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-normal text-white/80">Пароль</span>
            <input
              autoComplete="current-password"
              className="w-full rounded-control border border-white/10 bg-midnight/60 px-4 py-3 text-base text-white outline-none transition focus:border-white/40 focus:ring-2 focus:ring-white/60"
              name="password"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              required
              type="password"
              value={password}
            />
          </label>

          {error ? (
            <p className="rounded-control border border-error/40 bg-error/15 px-4 py-3 text-sm text-white">
              {error}
            </p>
          ) : null}

          <button
            className="w-full rounded-control bg-white px-4 py-3 text-sm font-bold text-primary transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? 'Вход...' : 'Войти'}
          </button>
        </form>
      </div>
    </main>
  );
}
