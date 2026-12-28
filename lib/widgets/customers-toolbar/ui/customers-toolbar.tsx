import { PageToolbar, SearchInput } from '@/lib/shared/ui';

type CustomersToolbarProps = {
  onSearchChange: (value: string) => void;
  search: string;
  total?: number;
};

export function CustomersToolbar({ onSearchChange, search, total }: CustomersToolbarProps) {
  return (
    <PageToolbar
      title="Клиенты"
      total={total}
      search={
        <SearchInput
          containerClassName="min-w-0 flex-1"
          onChange={(event) => {
            onSearchChange(event.target.value);
          }}
          placeholder="Поиск по имени, телефону..."
          value={search}
        />
      }
    />
  );
}
