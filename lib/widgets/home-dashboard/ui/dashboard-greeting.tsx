function getGreetingLabel() {
  const hour = new Date().getHours();
  if (hour < 12) return 'ДОБРОЕ УТРО';
  if (hour < 18) return 'ДОБРЫЙ ДЕНЬ';
  return 'ДОБРЫЙ ВЕЧЕР';
}

export type DashboardGreetingProps = {
  displayName: string;
  companyName: string | null;
};

export function DashboardGreeting({ displayName, companyName }: DashboardGreetingProps) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-bold tracking-label text-gray-500 uppercase">
        {getGreetingLabel()}, {displayName}
      </p>
      {companyName ? (
        <h1 className="mt-1 text-2xl leading-tight font-bold tracking-tight text-midnight lg:text-3xl">
          {companyName}
        </h1>
      ) : null}
    </div>
  );
}
