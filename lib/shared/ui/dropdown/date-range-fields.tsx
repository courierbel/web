import { Input } from '@/lib/shared/ui/input';

type DateRangeFieldsProps = {
  from: string;
  to: string;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
};

export function DateRangeFields({
  from,
  to,
  onFromChange,
  onToChange,
}: DateRangeFieldsProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <Input
        aria-label="Дата начала"
        className="h-control md:h-control-sm"
        onChange={(event) => onFromChange(event.target.value)}
        type="date"
        value={from}
      />
      <Input
        aria-label="Дата окончания"
        className="h-control md:h-control-sm"
        onChange={(event) => onToChange(event.target.value)}
        type="date"
        value={to}
      />
    </div>
  );
}
