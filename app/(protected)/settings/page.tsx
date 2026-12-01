import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Настройки | Spryfin',
};

export default function Page() {
  return (
    <div className="px-8 py-10">
      <h1 className="text-3xl font-semibold text-gray-900">Настройки</h1>
    </div>
  );
}
