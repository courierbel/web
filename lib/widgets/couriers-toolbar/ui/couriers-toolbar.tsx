import { PageToolbar, SearchInput } from '@/lib/shared/ui';

type CouriersToolbarProps = {
  onSearchChange: (value: string) => void;
  search: string;
  total?: number;
};

export function CouriersToolbar({ onSearchChange, search, total }: CouriersToolbarProps) {
  return (
    <PageToolbar
      title="Курьеры"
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
