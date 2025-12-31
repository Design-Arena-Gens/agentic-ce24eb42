import Sidebar from '@/components/Sidebar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 lg:grid lg:grid-cols-[18rem_1fr] lg:px-8 lg:py-10">
        <Sidebar />
        <div className="flex flex-col gap-6">
          <header className="flex flex-col gap-3 rounded-2xl bg-white p-6 shadow-sm lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Student Attendance</p>
              <h1 className="text-2xl font-bold text-slate-900">Operations Console</h1>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
              <div className="flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2">
                <span className="block h-2 w-2 rounded-full bg-emerald-500" />
                System healthy
              </div>
              <div className="rounded-full bg-slate-100 px-4 py-2">
                {new Date().toLocaleDateString(undefined, {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </div>
            </div>
          </header>
          <main className="flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}
