import { AuthGuard } from '@/lib/features/auth-guard';

type WizardLayoutProps = {
  children: React.ReactNode;
};

export default function WizardLayout({ children }: WizardLayoutProps) {
  return (
    <AuthGuard>
      <div className="min-h-dvh bg-page">{children}</div>
    </AuthGuard>
  );
}
