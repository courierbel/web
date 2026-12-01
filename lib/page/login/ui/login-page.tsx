'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import { login, selectIsAuthenticated } from '@/lib/entity/auth';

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
      router.replace('/');
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await dispatch(login({ phone, password })).unwrap();
      router.replace('/');
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Не удалось войти');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-full items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-gray-800/60 p-8 shadow-xl backdrop-blur">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold text-white">Вход в Spryfin</h1>
          <p className="mt-2 text-sm text-gray-400">Введите телефон и пароль для входа</p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <label className="block space-y-2">
            <span className="text-sm font-medium text-gray-300">Телефон</span>
            <input
              autoComplete="tel"
              className="w-full rounded-lg border border-white/10 bg-gray-900/80 px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              name="phone"
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+375 (XX) XXX-XX-XX"
              required
              type="tel"
              value={phone}
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-gray-300">Пароль</span>
            <input
              autoComplete="current-password"
              className="w-full rounded-lg border border-white/10 bg-gray-900/80 px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              name="password"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              required
              type="password"
              value={password}
            />
          </label>

          {error ? (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </p>
          ) : null}

          <button
            className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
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
