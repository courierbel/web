import { WizardHeader } from '@/lib/widgets/route-wizard-ui';

type RouteWizardLayoutProps = {
  children: React.ReactNode;
};

export default function RouteWizardLayout({ children }: RouteWizardLayoutProps) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-5 px-4 pt-[max(1rem,env(safe-area-inset-top))] md:px-6">
      <WizardHeader />
      {children}
    </div>
  );
}
