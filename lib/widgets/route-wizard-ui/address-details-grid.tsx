'use client';

import { FormField, Input } from '@/lib/shared/ui/input';

type AddressDetailsGridProps = {
  entrance: string;
  floor: string;
  apartment: string;
  onEntranceChange: (value: string) => void;
  onFloorChange: (value: string) => void;
  onApartmentChange: (value: string) => void;
};

export function AddressDetailsGrid({
  entrance,
  floor,
  apartment,
  onEntranceChange,
  onFloorChange,
  onApartmentChange,
}: AddressDetailsGridProps) {
  return (
    <div className="grid grid-cols-3 gap-3">
      <FormField label="Подъезд" required>
        {({ id }) => (
          <Input
            id={id}
            placeholder="—"
            inputMode="numeric"
            value={entrance}
            onChange={(event) => onEntranceChange(event.target.value)}
          />
        )}
      </FormField>
      <FormField label="Этаж" required>
        {({ id }) => (
          <Input
            id={id}
            placeholder="—"
            inputMode="numeric"
            value={floor}
            onChange={(event) => onFloorChange(event.target.value)}
          />
        )}
      </FormField>
      <FormField label="Кв. / офис" required>
        {({ id }) => (
          <Input
            id={id}
            placeholder="—"
            value={apartment}
            onChange={(event) => onApartmentChange(event.target.value)}
          />
        )}
      </FormField>
    </div>
  );
}
