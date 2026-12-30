import { Moon } from 'lucide-react';

type CourierOfflineHeroProps = {
  title?: string;
  subtitle?: string;
};

export function CourierOfflineHero({
  title = 'Готов к новым заказам?',
  subtitle = 'Выйди на смену, чтобы начать принимать заказы на доставку.',
}: CourierOfflineHeroProps) {
  return (
    <section className="flex flex-col items-center rounded-card-lg bg-background px-5 py-8 text-center shadow-card">
      <div className="flex size-28 items-center justify-center rounded-full bg-primary-tint">
        <Moon className="size-12 text-primary" strokeWidth={1.75} />
      </div>
      <h2 className="mt-5 text-2xl leading-8 font-extrabold text-gray-900">
        {title}
      </h2>
      <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">{subtitle}</p>
    </section>
  );
}
