type MissingValueProps = {
  missingNote: string;
};

export function MissingValue({ missingNote }: MissingValueProps) {
  return (
    <span className="text-gray-900">
      — <span className="text-xs font-normal text-gray-400">({missingNote})</span>
    </span>
  );
}

type OptionalValueProps = {
  missingNote: string;
  value: string | null | undefined;
};

export function OptionalValue({ missingNote, value }: OptionalValueProps) {
  if (value) {
    return <>{value}</>;
  }

  return <MissingValue missingNote={missingNote} />;
}
