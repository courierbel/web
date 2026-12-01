import { Search } from 'lucide-react';

type CustomersToolbarProps = {
  onSearchChange: (value: string) => void;
  search: string;
  total?: number;
};

export function CustomersToolbar({ onSearchChange, search, total }: CustomersToolbarProps) {
  return (
    <section className="border-b border-gray-200 bg-white px-4 py-2.5 sm:px-6">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <div className="mr-1 flex min-w-0 items-baseline gap-2">
          <h1 className="text-lg font-bold text-gray-900">Клиенты</h1>
          {total != null ? (
            <span className="text-xs text-gray-500">Всего: {total}</span>
          ) : null}
        </div>

        <div className="flex min-w-[200px] flex-1 basis-full items-center gap-2 sm:ml-auto sm:basis-auto lg:max-w-md">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-gray-400" />
            <input
              className="h-8 w-full rounded-full border border-gray-200 bg-white pr-3 pl-9 text-xs text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              onChange={(event) => {
                onSearchChange(event.target.value);
              }}
              placeholder="Поиск по имени, телефону..."
              type="search"
              value={search}
            />
          </label>
        </div>
      </div>
    </section>
  );
}
