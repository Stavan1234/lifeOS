// app/dashboard/layout.tsx
import { Sidebar } from '@/components/layout/Sidebar';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect('/auth/signin');
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 ml-64 p-6">
        <div className="max-w-7xl mx-auto animate-slide-up">{children}</div>
      </main>
    </div>
  );
}
