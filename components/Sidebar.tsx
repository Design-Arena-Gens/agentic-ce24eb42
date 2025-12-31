'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';

const navigation = [
  { name: 'Dashboard', href: '/' },
  { name: 'Students', href: '/students' },
  { name: 'Attendance', href: '/attendance' },
  { name: 'Reports', href: '/reports' },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="space-y-1">
      {navigation.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.name}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-all ${
              isActive
                ? 'bg-brand-600 text-white shadow'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center gap-2 rounded-md bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow"
        >
          <Bars3Icon className="h-5 w-5" />
          Menu
        </button>
      </div>

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 transform bg-white shadow-lg transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:flex lg:flex-col`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 lg:justify-center lg:border-none">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">Academy Suite</p>
            <p className="text-lg font-bold text-slate-900">Attendance Manager</p>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="rounded-md p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <NavLinks onNavigate={() => setIsOpen(false)} />
        </div>
        <div className="border-t border-slate-200 px-6 py-4 text-xs text-slate-500">
          © {new Date().getFullYear()} Academy Suite
        </div>
      </aside>

      {isOpen ? (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      ) : null}
    </>
  );
}
