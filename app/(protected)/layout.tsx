import { AuthGuard } from '@/lib/features/auth-guard';
import { ProtectedLayout } from '@/lib/app/layouts/protected-layout';

type ProtectedLayoutProps = {
  children: React.ReactNode;
};

export default function Layout({ children }: ProtectedLayoutProps) {
  return (
    <AuthGuard>
      <ProtectedLayout>{children}</ProtectedLayout>
    </AuthGuard>
  );
}
