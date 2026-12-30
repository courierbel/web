type WaypointCommentProps = {
  comment: string | null | undefined;
  className?: string;
};

export function WaypointComment({ comment, className }: WaypointCommentProps) {
  const text = comment?.trim();

  if (!text) {
    return null;
  }

  return (
    <p
      className={
        className ??
        'mt-2 rounded-card bg-gray-50 px-3 py-2 text-sm leading-5 break-words text-gray-700'
      }
    >
      {text}
    </p>
  );
}
