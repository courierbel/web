import { AlertTriangle } from 'lucide-react';

export type DashboardIssueProps = {
  title?: string;
  message: string;
};

export function DashboardIssue({
  title = 'Не удалось создать заказ',
  message,
}: DashboardIssueProps) {
  return (
    <div className="flex items-center gap-3 rounded-card border border-error/20 bg-error-tint p-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-control bg-error text-white shadow-card">
        <AlertTriangle className="size-5" strokeWidth={2.25} />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-bold text-error">{title}</p>
        <p className="text-sm text-gray-500">{message}</p>
      </div>
    </div>
  );
}
