'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { useAttendance } from '@/context/AttendanceContext';

const statusStyles: Record<string, string> = {
  Present: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Absent: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  Late: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Excused: 'bg-sky-50 text-sky-700 ring-sky-600/20',
};

const statusAccent: Record<string, string> = {
  Present: 'bg-emerald-500',
  Absent: 'bg-rose-500',
  Late: 'bg-amber-500',
  Excused: 'bg-sky-500',
};

export default function DashboardPage() {
  const { students, records, summaries, attendanceRate, isReady } = useAttendance();

  const activeStudents = students.filter((student) => student.isActive).length;
  const flaggedStudents = summaries.filter((summary) => summary.attendanceRate < 90).length;

  const recentRecords = useMemo(() => {
    return [...records]
      .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime())
      .slice(0, 5);
  }, [records]);

  const dailyTrend = useMemo(() => {
    const today = new Date();
    const days = Array.from({ length: 7 }, (_, index) => {
      const day = new Date(today);
      day.setDate(today.getDate() - (6 - index));
      const iso = day.toISOString().slice(0, 10);
      const dayRecords = records.filter((record) => record.date === iso);
      const present = dayRecords.filter((record) => record.status === 'Present').length;
      const total = dayRecords.length || activeStudents || 1;
      const rate = Math.round((present / total) * 100);
      return {
        label: day.toLocaleDateString(undefined, { weekday: 'short' }),
        rate,
      };
    });
    return days;
  }, [records, activeStudents]);

  const getStudentName = (id: string) => {
    const student = students.find((item) => item.id === id);
    if (!student) return 'Unknown student';
    return `${student.firstName} ${student.lastName}`;
  };

  if (!isReady) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-sm text-slate-500">Loading dashboard…</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-2xl bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Total Students</p>
          <p className="mt-3 text-3xl font-bold text-slate-900">{students.length}</p>
          <p className="mt-1 text-xs text-slate-500">{activeStudents} active / {students.length - activeStudents} archived</p>
        </article>
        <article className="rounded-2xl bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Attendance Rate</p>
          <p className="mt-3 text-3xl font-bold text-slate-900">{attendanceRate}%</p>
          <div className="mt-4 h-2 rounded-full bg-slate-100">
            <div
              className="h-2 rounded-full bg-brand-500 transition-all"
              style={{ width: `${attendanceRate}%` }}
            />
          </div>
        </article>
        <article className="rounded-2xl bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Flagged Students</p>
          <p className="mt-3 text-3xl font-bold text-slate-900">{flaggedStudents}</p>
          <p className="mt-1 text-xs text-slate-500">Below 90% attendance rate</p>
        </article>
        <article className="rounded-2xl bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Records This Week</p>
          <p className="mt-3 text-3xl font-bold text-slate-900">{records.filter((record) => {
            const recordDate = new Date(record.date);
            const today = new Date();
            const diff = (today.getTime() - recordDate.getTime()) / (1000 * 60 * 60 * 24);
            return diff <= 7;
          }).length}</p>
          <p className="mt-1 text-xs text-slate-500">Captured within the last 7 days</p>
        </article>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <article className="rounded-2xl bg-white p-6 shadow-sm">
          <header className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Attendance Trend</h2>
            <span className="text-xs uppercase tracking-wide text-slate-400">Last 7 days</span>
          </header>
          <div className="mt-6 grid grid-cols-7 gap-3">
            {dailyTrend.map((item) => (
              <div key={item.label} className="flex flex-col items-center gap-2">
                <div className="flex h-40 w-full items-end rounded-xl bg-slate-100 p-2">
                  <span
                    className="w-full rounded-lg bg-brand-500"
                    style={{ height: `${Math.max(10, item.rate)}%` }}
                    aria-label={`Attendance ${item.rate}%`}
                  />
                </div>
                <div className="text-sm font-medium text-slate-600">{item.label}</div>
                <div className="text-xs text-slate-400">{item.rate}%</div>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-2xl bg-white p-6 shadow-sm">
          <header className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Recent Attendance</h2>
            <Link href="/attendance" className="text-sm font-medium text-brand-600 hover:text-brand-700">
              Manage attendance
            </Link>
          </header>
          <ul className="mt-6 space-y-4">
            {recentRecords.length === 0 ? (
              <li className="text-sm text-slate-500">No attendance records yet.</li>
            ) : (
              recentRecords.map((record) => (
                <li
                  key={record.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{getStudentName(record.studentId)}</p>
                    <p className="text-xs text-slate-500">
                      {new Date(record.date).toLocaleDateString()} · {record.note || 'No notes'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400">
                      {new Date(record.recordedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${
                      statusStyles[record.status]
                    }`}>
                      <span className={`h-2 w-2 rounded-full ${statusAccent[record.status]}`} />
                      {record.status}
                    </span>
                  </div>
                </li>
              ))
            )}
          </ul>
        </article>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <header className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Performance Overview</h2>
          <Link href="/reports" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            View full reports
          </Link>
        </header>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-4 py-3 text-left font-semibold text-slate-600">Student</th>
                <th scope="col" className="px-4 py-3 text-left font-semibold text-slate-600">Present</th>
                <th scope="col" className="px-4 py-3 text-left font-semibold text-slate-600">Absent</th>
                <th scope="col" className="px-4 py-3 text-left font-semibold text-slate-600">Late</th>
                <th scope="col" className="px-4 py-3 text-left font-semibold text-slate-600">Excused</th>
                <th scope="col" className="px-4 py-3 text-left font-semibold text-slate-600">Attendance %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summaries.map((summary) => (
                <tr key={summary.studentId} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{summary.studentName}</td>
                  <td className="px-4 py-3 text-slate-600">{summary.present}</td>
                  <td className="px-4 py-3 text-slate-600">{summary.absent}</td>
                  <td className="px-4 py-3 text-slate-600">{summary.late}</td>
                  <td className="px-4 py-3 text-slate-600">{summary.excused}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                      {summary.attendanceRate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
