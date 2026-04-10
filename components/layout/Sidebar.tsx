// components/layout/Sidebar.tsx
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, CheckSquare, Wallet, Flame, Bell, Settings, LogOut } from 'lucide-react';
import { signOut } from 'next-auth/react';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Tasks', href: '/dashboard/tasks', icon: CheckSquare },
  { name: 'Expenses', href: '/dashboard/expenses', icon: Wallet },
  { name: 'Habits', href: '/dashboard/habits', icon: Flame },
  { name: 'Reminders', href: '/dashboard/reminders', icon: Bell },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-card border-r border-border p-4 flex flex-col">
      <div className="flex items-center gap-2 px-2 py-4 mb-6">
        <div className="w-8 h-8 bg-primary rounded-full animate-bounce-in" />
        <span className="text-xl font-semibold text-foreground">LifeOS</span>
      </div>
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <Button variant={isActive ? "secondary" : "ghost"} className={`w-full justify-start gap-3 rounded-xl ${isActive ? 'bg-secondary-light text-foreground' : ''}`}>
                <Icon className="h-5 w-5" />
                {item.name}
              </Button>
            </Link>
          );
        })}
      </nav>
      <div className="pt-4 border-t border-border space-y-2">
        <Button variant="ghost" className="w-full justify-start gap-3 rounded-xl"><Settings className="h-5 w-5" />Settings</Button>
        <Button variant="ghost" className="w-full justify-start gap-3 rounded-xl text-error hover:text-error" onClick={() => signOut()}><LogOut className="h-5 w-5" />Sign Out</Button>
      </div>
    </aside>
  );
}
