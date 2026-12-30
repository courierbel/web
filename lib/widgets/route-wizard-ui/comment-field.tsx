'use client';

import { FormField, Textarea } from '@/lib/shared/ui/input';

type CommentFieldProps = {
  value: string;
  onChange: (value: string) => void;
};

export function CommentField({ value, onChange }: CommentFieldProps) {
  return (
    <FormField hint="Необязательно" label="Комментарий">
      {({ id, describedBy }) => (
        <Textarea
          aria-describedby={describedBy}
          id={id}
          placeholder="Например, код домофона"
          rows={3}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </FormField>
  );
}
