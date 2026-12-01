import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Аналитика | Spryfin',
};

export default function Page() {
  return (
    <div className="px-8 py-10">
      <h1 className="text-3xl font-semibold text-gray-900">Аналитика</h1>
    </div>
  );
}
